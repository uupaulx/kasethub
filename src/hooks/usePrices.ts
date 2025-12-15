import { useQuery } from '@tanstack/react-query';
import {
  fetchPricesData,
  calculatePricesForMonth,
  calculateHeatMapData,
  getLatestUpdateInfo,
  getAvailableMonths,
  getAvailableYears,
  getUniqueCategories,
  categories,
  MONTH_NAMES,
  MONTH_NAMES_FULL,
} from '@/services/pricesApi';
import type { CropPriceData, CurrentPrice, MonthOption, HeatMapRow } from '@/services/pricesApi';

interface UsePricesOptions {
  enabled?: boolean;
  refetchInterval?: number;
}

interface PricesData {
  rawData: CropPriceData[];
  availableMonths: MonthOption[];
  availableYears: number[];
  categories: string[];
  latestMonth: { year: number; month: string; monthIndex: number } | null;
}

export const usePrices = (options: UsePricesOptions = {}) => {
  const { enabled = true, refetchInterval = 60 * 60 * 1000 } = options; // 1 hour default

  return useQuery<PricesData, Error>({
    queryKey: ['prices'],
    queryFn: async () => {
      const rawData = await fetchPricesData();
      const availableMonths = getAvailableMonths(rawData);
      const availableYears = getAvailableYears(rawData);
      const categories = getUniqueCategories(rawData);
      const latestMonth = getLatestUpdateInfo(rawData);

      return {
        rawData,
        availableMonths,
        availableYears,
        categories,
        latestMonth,
      };
    },
    enabled,
    refetchInterval,
    staleTime: 30 * 60 * 1000, // 30 minutes
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};

// Helper function to get prices for a specific month
export const getPricesForMonth = (
  rawData: CropPriceData[],
  year: number,
  monthIndex: number
): CurrentPrice[] => {
  return calculatePricesForMonth(rawData, year, monthIndex);
};

// Helper function to get heat map data for a specific year
export const getHeatMapForYear = (
  rawData: CropPriceData[],
  year: number
): HeatMapRow[] => {
  return calculateHeatMapData(rawData, year);
};

export { categories, MONTH_NAMES, MONTH_NAMES_FULL };
export type { CropPriceData, CurrentPrice, PricesData, MonthOption, HeatMapRow };
