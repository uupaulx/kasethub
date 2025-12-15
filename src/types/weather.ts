// Weather data types for Open-Meteo API integration

export interface Location {
  name: string;
  nameTh: string;
  lat: number;
  lon: number;
}

export interface CurrentWeather {
  temperature: number;
  humidity: number;
  windSpeed: number;
  precipitation: number;
  weatherCode: number;
  isDay: boolean;
}

export interface DailyForecast {
  date: Date;
  dayName: string;
  tempMax: number;
  tempMin: number;
  precipitationProbability: number;
  weatherCode: number;
}

export interface HourlyForecast {
  time: Date;
  hour: string;
  temperature: number;
  weatherCode: number;
  precipitationProbability: number;
  humidity: number;
  windSpeed: number;
}

export interface WeatherData {
  location: Location;
  current: CurrentWeather;
  forecast: DailyForecast[];
  hourlyForecast: HourlyForecast[];
  lastUpdated: Date;
}

// Open-Meteo API response types
export interface OpenMeteoCurrentResponse {
  latitude: number;
  longitude: number;
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
    is_day: number;
  };
}

export interface OpenMeteoDailyResponse {
  latitude: number;
  longitude: number;
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
    weather_code: number[];
  };
}

export interface OpenMeteoResponse extends OpenMeteoCurrentResponse {
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
    weather_code: number[];
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
    precipitation_probability: number[];
    relative_humidity_2m: number[];
    wind_speed_10m: number[];
  };
}

// Historical Weather Types
export interface HistoricalDayData {
  date: string;
  tempMax: number;
  tempMin: number;
  tempMean: number;
  precipitation: number;
  weatherCode: number;
  windSpeedMax: number;
}

export interface HistoricalMonthSummary {
  month: number; // 1-12
  year: number;
  avgTempMax: number;
  avgTempMin: number;
  totalPrecipitation: number;
  rainyDays: number;
  stormDays: number;
}

export interface StormEvent {
  date: string;
  weatherCode: number;
  description: string;
  precipitation: number;
  windSpeed: number;
  severity: 'low' | 'medium' | 'high';
}

export interface HistoricalWeatherData {
  location: Location;
  dailyData: HistoricalDayData[];
  monthlySummary: HistoricalMonthSummary[];
  stormEvents: StormEvent[];
  dateRange: {
    start: string;
    end: string;
  };
}

export interface OpenMeteoHistoricalResponse {
  latitude: number;
  longitude: number;
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    temperature_2m_mean: number[];
    precipitation_sum: number[];
    weather_code: number[];
    wind_speed_10m_max: number[];
  };
}

// Weather code descriptions (WMO codes)
export const weatherCodeDescriptions: Record<number, { description: string; descriptionTh: string }> = {
  0: { description: 'Clear sky', descriptionTh: 'ท้องฟ้าแจ่มใส' },
  1: { description: 'Mainly clear', descriptionTh: 'ท้องฟ้าโปร่ง' },
  2: { description: 'Partly cloudy', descriptionTh: 'มีเมฆบางส่วน' },
  3: { description: 'Overcast', descriptionTh: 'มีเมฆมาก' },
  45: { description: 'Fog', descriptionTh: 'หมอก' },
  48: { description: 'Depositing rime fog', descriptionTh: 'หมอกเยือกแข็ง' },
  51: { description: 'Light drizzle', descriptionTh: 'ฝนละอองเบา' },
  53: { description: 'Moderate drizzle', descriptionTh: 'ฝนละอองปานกลาง' },
  55: { description: 'Dense drizzle', descriptionTh: 'ฝนละอองหนัก' },
  61: { description: 'Slight rain', descriptionTh: 'ฝนเบา' },
  63: { description: 'Moderate rain', descriptionTh: 'ฝนปานกลาง' },
  65: { description: 'Heavy rain', descriptionTh: 'ฝนหนัก' },
  71: { description: 'Slight snow', descriptionTh: 'หิมะเบา' },
  73: { description: 'Moderate snow', descriptionTh: 'หิมะปานกลาง' },
  75: { description: 'Heavy snow', descriptionTh: 'หิมะหนัก' },
  77: { description: 'Snow grains', descriptionTh: 'เม็ดหิมะ' },
  80: { description: 'Slight rain showers', descriptionTh: 'ฝนโปรยเบา' },
  81: { description: 'Moderate rain showers', descriptionTh: 'ฝนโปรยปานกลาง' },
  82: { description: 'Violent rain showers', descriptionTh: 'ฝนโปรยหนัก' },
  85: { description: 'Slight snow showers', descriptionTh: 'หิมะโปรยเบา' },
  86: { description: 'Heavy snow showers', descriptionTh: 'หิมะโปรยหนัก' },
  95: { description: 'Thunderstorm', descriptionTh: 'พายุฝนฟ้าคะนอง' },
  96: { description: 'Thunderstorm with slight hail', descriptionTh: 'พายุฟ้าคะนองมีลูกเห็บเล็กน้อย' },
  99: { description: 'Thunderstorm with heavy hail', descriptionTh: 'พายุฟ้าคะนองมีลูกเห็บหนัก' },
};
