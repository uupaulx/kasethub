import { useQuery, useQueries } from '@tanstack/react-query';
import { fetchWeatherData, fetchLast12MonthsWeather, getLocationByThaiName, THAI_LOCATIONS, THAI_MONTH_NAMES } from '@/services/weatherApi';
import type { Location, WeatherData, HistoricalWeatherData } from '@/types/weather';

interface UseWeatherOptions {
  enabled?: boolean;
  refetchInterval?: number;
}

export const useWeather = (
  locationNameTh: string,
  options: UseWeatherOptions = {}
) => {
  const { enabled = true, refetchInterval = 30 * 60 * 1000 } = options; // 30 minutes default

  const location = getLocationByThaiName(locationNameTh);

  return useQuery<WeatherData, Error>({
    queryKey: ['weather', locationNameTh],
    queryFn: () => {
      if (!location) {
        throw new Error(`Location not found: ${locationNameTh}`);
      }
      return fetchWeatherData(location);
    },
    enabled: enabled && !!location,
    refetchInterval,
    staleTime: 10 * 60 * 1000, // 10 minutes
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};

// Hook for historical weather data (past 12 months)
export const useHistoricalWeather = (
  locationNameTh: string,
  options: UseWeatherOptions = {}
) => {
  const { enabled = true } = options;

  const location = getLocationByThaiName(locationNameTh);

  return useQuery<HistoricalWeatherData, Error>({
    queryKey: ['historicalWeather', locationNameTh],
    queryFn: () => {
      if (!location) {
        throw new Error(`Location not found: ${locationNameTh}`);
      }
      return fetchLast12MonthsWeather(location);
    },
    enabled: enabled && !!location,
    staleTime: 60 * 60 * 1000, // 1 hour - historical data doesn't change often
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};

// Hook for fetching weather data for all 77 provinces
export const useAllProvincesWeather = (options: UseWeatherOptions = {}) => {
  const { enabled = true } = options;

  const queries = useQueries({
    queries: THAI_LOCATIONS.map((location) => ({
      queryKey: ['weather', location.nameTh],
      queryFn: () => fetchWeatherData(location),
      enabled,
      staleTime: 30 * 60 * 1000, // 30 minutes
      retry: 2,
      retryDelay: 1000,
    })),
  });

  const isLoading = queries.some((q) => q.isLoading);
  const loadedCount = queries.filter((q) => q.isSuccess).length;
  const totalCount = THAI_LOCATIONS.length;
  const progress = Math.round((loadedCount / totalCount) * 100);

  const data = queries
    .map((q, index) => ({
      location: THAI_LOCATIONS[index],
      weather: q.data,
      isLoading: q.isLoading,
      isError: q.isError,
    }))
    .filter((item) => item.weather);

  return {
    data,
    isLoading,
    loadedCount,
    totalCount,
    progress,
    refetchAll: () => queries.forEach((q) => q.refetch()),
  };
};

// Hook for fetching historical data for all provinces (lightweight version - only summary)
export const useAllProvincesHistorical = (options: UseWeatherOptions = {}) => {
  const { enabled = true } = options;

  const queries = useQueries({
    queries: THAI_LOCATIONS.map((location) => ({
      queryKey: ['historicalWeather', location.nameTh],
      queryFn: () => fetchLast12MonthsWeather(location),
      enabled,
      staleTime: 60 * 60 * 1000, // 1 hour
      retry: 2,
      retryDelay: 1000,
    })),
  });

  const isLoading = queries.some((q) => q.isLoading);
  const loadedCount = queries.filter((q) => q.isSuccess).length;
  const totalCount = THAI_LOCATIONS.length;
  const progress = Math.round((loadedCount / totalCount) * 100);

  const data = queries
    .map((q, index) => ({
      location: THAI_LOCATIONS[index],
      historical: q.data,
      isLoading: q.isLoading,
      isError: q.isError,
    }))
    .filter((item) => item.historical);

  return {
    data,
    isLoading,
    loadedCount,
    totalCount,
    progress,
    refetchAll: () => queries.forEach((q) => q.refetch()),
  };
};

export { THAI_LOCATIONS, THAI_MONTH_NAMES };
export type { Location, WeatherData, HistoricalWeatherData };
