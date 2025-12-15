// Weather API service using Open-Meteo (free, no API key required)
import type {
  Location,
  CurrentWeather,
  DailyForecast,
  HourlyForecast,
  WeatherData,
  OpenMeteoResponse,
  HistoricalDayData,
  HistoricalMonthSummary,
  StormEvent,
  HistoricalWeatherData,
  OpenMeteoHistoricalResponse,
} from '@/types/weather';
import { weatherCodeDescriptions } from '@/types/weather';

// Thai locations with coordinates - All 77 provinces
export const THAI_LOCATIONS: Location[] = [
  // Central Region
  { name: 'Bangkok', nameTh: 'กรุงเทพมหานคร', lat: 13.7563, lon: 100.5018 },
  { name: 'Nonthaburi', nameTh: 'นนทบุรี', lat: 13.8621, lon: 100.5144 },
  { name: 'Pathum Thani', nameTh: 'ปทุมธานี', lat: 14.0208, lon: 100.5250 },
  { name: 'Samut Prakan', nameTh: 'สมุทรปราการ', lat: 13.5991, lon: 100.5998 },
  { name: 'Samut Sakhon', nameTh: 'สมุทรสาคร', lat: 13.5475, lon: 100.2742 },
  { name: 'Samut Songkhram', nameTh: 'สมุทรสงคราม', lat: 13.4098, lon: 100.0022 },
  { name: 'Nakhon Pathom', nameTh: 'นครปฐม', lat: 13.8196, lon: 100.0647 },
  { name: 'Ayutthaya', nameTh: 'พระนครศรีอยุธยา', lat: 14.3532, lon: 100.5685 },
  { name: 'Ang Thong', nameTh: 'อ่างทอง', lat: 14.5896, lon: 100.4549 },
  { name: 'Lopburi', nameTh: 'ลพบุรี', lat: 14.7995, lon: 100.6534 },
  { name: 'Singburi', nameTh: 'สิงห์บุรี', lat: 14.8936, lon: 100.3967 },
  { name: 'Chainat', nameTh: 'ชัยนาท', lat: 15.1851, lon: 100.1251 },
  { name: 'Saraburi', nameTh: 'สระบุรี', lat: 14.5289, lon: 100.9102 },
  { name: 'Nakhon Nayok', nameTh: 'นครนายก', lat: 14.2069, lon: 101.2130 },
  { name: 'Prachinburi', nameTh: 'ปราจีนบุรี', lat: 14.0509, lon: 101.3716 },
  { name: 'Sa Kaeo', nameTh: 'สระแก้ว', lat: 13.8240, lon: 102.0645 },
  { name: 'Chachoengsao', nameTh: 'ฉะเชิงเทรา', lat: 13.6904, lon: 101.0779 },
  { name: 'Chonburi', nameTh: 'ชลบุรี', lat: 13.3611, lon: 100.9847 },
  { name: 'Rayong', nameTh: 'ระยอง', lat: 12.6814, lon: 101.2816 },
  { name: 'Chanthaburi', nameTh: 'จันทบุรี', lat: 12.6113, lon: 102.1039 },
  { name: 'Trat', nameTh: 'ตราด', lat: 12.2428, lon: 102.5177 },

  // Northern Region
  { name: 'Chiang Mai', nameTh: 'เชียงใหม่', lat: 18.7883, lon: 98.9853 },
  { name: 'Chiang Rai', nameTh: 'เชียงราย', lat: 19.9105, lon: 99.8406 },
  { name: 'Lamphun', nameTh: 'ลำพูน', lat: 18.5747, lon: 99.0087 },
  { name: 'Lampang', nameTh: 'ลำปาง', lat: 18.2888, lon: 99.4907 },
  { name: 'Mae Hong Son', nameTh: 'แม่ฮ่องสอน', lat: 19.3020, lon: 97.9654 },
  { name: 'Nan', nameTh: 'น่าน', lat: 18.7756, lon: 100.7730 },
  { name: 'Phayao', nameTh: 'พะเยา', lat: 19.1664, lon: 99.9019 },
  { name: 'Phrae', nameTh: 'แพร่', lat: 18.1445, lon: 100.1403 },
  { name: 'Uttaradit', nameTh: 'อุตรดิตถ์', lat: 17.6200, lon: 100.0993 },
  { name: 'Sukhothai', nameTh: 'สุโขทัย', lat: 17.0156, lon: 99.8226 },
  { name: 'Tak', nameTh: 'ตาก', lat: 16.8840, lon: 99.1258 },
  { name: 'Kamphaeng Phet', nameTh: 'กำแพงเพชร', lat: 16.4827, lon: 99.5226 },
  { name: 'Phitsanulok', nameTh: 'พิษณุโลก', lat: 16.8211, lon: 100.2659 },
  { name: 'Phichit', nameTh: 'พิจิตร', lat: 16.4429, lon: 100.3488 },
  { name: 'Phetchabun', nameTh: 'เพชรบูรณ์', lat: 16.4189, lon: 101.1591 },
  { name: 'Nakhon Sawan', nameTh: 'นครสวรรค์', lat: 15.7030, lon: 100.1371 },
  { name: 'Uthai Thani', nameTh: 'อุทัยธานี', lat: 15.3835, lon: 100.0245 },

  // Northeastern Region (Isan)
  { name: 'Nakhon Ratchasima', nameTh: 'นครราชสีมา', lat: 14.9799, lon: 102.0978 },
  { name: 'Khon Kaen', nameTh: 'ขอนแก่น', lat: 16.4322, lon: 102.8236 },
  { name: 'Udon Thani', nameTh: 'อุดรธานี', lat: 17.4156, lon: 102.7872 },
  { name: 'Ubon Ratchathani', nameTh: 'อุบลราชธานี', lat: 15.2287, lon: 104.8564 },
  { name: 'Loei', nameTh: 'เลย', lat: 17.4860, lon: 101.7223 },
  { name: 'Nong Khai', nameTh: 'หนองคาย', lat: 17.8783, lon: 102.7420 },
  { name: 'Nong Bua Lam Phu', nameTh: 'หนองบัวลำภู', lat: 17.2218, lon: 102.4260 },
  { name: 'Bueng Kan', nameTh: 'บึงกาฬ', lat: 18.3609, lon: 103.6466 },
  { name: 'Sakon Nakhon', nameTh: 'สกลนคร', lat: 17.1545, lon: 104.1348 },
  { name: 'Nakhon Phanom', nameTh: 'นครพนม', lat: 17.3920, lon: 104.7694 },
  { name: 'Mukdahan', nameTh: 'มุกดาหาร', lat: 16.5453, lon: 104.7235 },
  { name: 'Kalasin', nameTh: 'กาฬสินธุ์', lat: 16.4314, lon: 103.5059 },
  { name: 'Maha Sarakham', nameTh: 'มหาสารคาม', lat: 16.1851, lon: 103.3008 },
  { name: 'Roi Et', nameTh: 'ร้อยเอ็ด', lat: 16.0567, lon: 103.6521 },
  { name: 'Yasothon', nameTh: 'ยโสธร', lat: 15.7944, lon: 104.1450 },
  { name: 'Amnat Charoen', nameTh: 'อำนาจเจริญ', lat: 15.8656, lon: 104.6263 },
  { name: 'Chaiyaphum', nameTh: 'ชัยภูมิ', lat: 15.8068, lon: 102.0317 },
  { name: 'Buriram', nameTh: 'บุรีรัมย์', lat: 14.9951, lon: 103.1116 },
  { name: 'Surin', nameTh: 'สุรินทร์', lat: 14.8829, lon: 103.4937 },
  { name: 'Sisaket', nameTh: 'ศรีสะเกษ', lat: 15.1186, lon: 104.3220 },

  // Western Region
  { name: 'Kanchanaburi', nameTh: 'กาญจนบุรี', lat: 14.0227, lon: 99.5328 },
  { name: 'Ratchaburi', nameTh: 'ราชบุรี', lat: 13.5282, lon: 99.8134 },
  { name: 'Suphan Buri', nameTh: 'สุพรรณบุรี', lat: 14.4744, lon: 100.1177 },
  { name: 'Phetchaburi', nameTh: 'เพชรบุรี', lat: 13.1119, lon: 99.9396 },
  { name: 'Prachuap Khiri Khan', nameTh: 'ประจวบคีรีขันธ์', lat: 11.8126, lon: 99.7957 },

  // Southern Region
  { name: 'Chumphon', nameTh: 'ชุมพร', lat: 10.4930, lon: 99.1800 },
  { name: 'Ranong', nameTh: 'ระนอง', lat: 9.9528, lon: 98.6085 },
  { name: 'Surat Thani', nameTh: 'สุราษฎร์ธานี', lat: 9.1382, lon: 99.3217 },
  { name: 'Phang Nga', nameTh: 'พังงา', lat: 8.4500, lon: 98.5300 },
  { name: 'Phuket', nameTh: 'ภูเก็ต', lat: 7.8804, lon: 98.3923 },
  { name: 'Krabi', nameTh: 'กระบี่', lat: 8.0863, lon: 98.9063 },
  { name: 'Nakhon Si Thammarat', nameTh: 'นครศรีธรรมราช', lat: 8.4324, lon: 99.9631 },
  { name: 'Trang', nameTh: 'ตรัง', lat: 7.5593, lon: 99.6114 },
  { name: 'Phatthalung', nameTh: 'พัทลุง', lat: 7.6167, lon: 100.0833 },
  { name: 'Songkhla', nameTh: 'สงขลา', lat: 7.1897, lon: 100.5954 },
  { name: 'Satun', nameTh: 'สตูล', lat: 6.6238, lon: 100.0673 },
  { name: 'Pattani', nameTh: 'ปัตตานี', lat: 6.8698, lon: 101.2501 },
  { name: 'Yala', nameTh: 'ยะลา', lat: 6.5410, lon: 101.2812 },
  { name: 'Narathiwat', nameTh: 'นราธิวาส', lat: 6.4318, lon: 101.8236 },
];

// Get location by Thai name
export const getLocationByThaiName = (nameTh: string): Location | undefined => {
  return THAI_LOCATIONS.find((loc) => loc.nameTh === nameTh);
};

// Calculate distance between two coordinates using Haversine formula
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Find nearest province from user's coordinates
export const findNearestProvince = (userLat: number, userLon: number): Location => {
  let nearestLocation = THAI_LOCATIONS[0];
  let minDistance = Infinity;

  for (const location of THAI_LOCATIONS) {
    const distance = calculateDistance(userLat, userLon, location.lat, location.lon);
    if (distance < minDistance) {
      minDistance = distance;
      nearestLocation = location;
    }
  }

  return nearestLocation;
};

// Open-Meteo API base URL
const API_BASE_URL = 'https://api.open-meteo.com/v1/forecast';

// Thai day names
const THAI_DAY_NAMES = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];

// Get Thai day name from date
const getThaiDayName = (date: Date): string => {
  return THAI_DAY_NAMES[date.getDay()];
};

// Fetch weather data from Open-Meteo API
export const fetchWeatherData = async (location: Location): Promise<WeatherData> => {
  const params = new URLSearchParams({
    latitude: location.lat.toString(),
    longitude: location.lon.toString(),
    current: 'temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,is_day',
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code',
    hourly: 'temperature_2m,weather_code,precipitation_probability,relative_humidity_2m,wind_speed_10m',
    timezone: 'Asia/Bangkok',
    forecast_days: '7',
  });

  const response = await fetch(`${API_BASE_URL}?${params}`);

  if (!response.ok) {
    throw new Error(`Failed to fetch weather data: ${response.statusText}`);
  }

  const data: OpenMeteoResponse = await response.json();

  // Transform current weather
  const current: CurrentWeather = {
    temperature: Math.round(data.current.temperature_2m),
    humidity: data.current.relative_humidity_2m,
    windSpeed: Math.round(data.current.wind_speed_10m),
    precipitation: data.current.precipitation,
    weatherCode: data.current.weather_code,
    isDay: data.current.is_day === 1,
  };

  // Transform daily forecast
  const forecast: DailyForecast[] = data.daily.time.map((dateStr, index) => {
    const date = new Date(dateStr);
    return {
      date,
      dayName: getThaiDayName(date),
      tempMax: Math.round(data.daily.temperature_2m_max[index]),
      tempMin: Math.round(data.daily.temperature_2m_min[index]),
      precipitationProbability: data.daily.precipitation_probability_max[index],
      weatherCode: data.daily.weather_code[index],
    };
  });

  // Transform hourly forecast (all 7 days * 24 hours = 168 hours)
  const hourlyForecast: HourlyForecast[] = data.hourly.time.map((timeStr, index) => {
    const time = new Date(timeStr);
    return {
      time,
      hour: time.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false }),
      temperature: Math.round(data.hourly.temperature_2m[index]),
      weatherCode: data.hourly.weather_code[index],
      precipitationProbability: data.hourly.precipitation_probability[index],
      humidity: data.hourly.relative_humidity_2m[index],
      windSpeed: Math.round(data.hourly.wind_speed_10m[index]),
    };
  });

  return {
    location,
    current,
    forecast,
    hourlyForecast,
    lastUpdated: new Date(),
  };
};

// Get weather description from code (Thai)
export const getWeatherDescription = (code: number): string => {
  return weatherCodeDescriptions[code]?.descriptionTh ?? 'ไม่ทราบสภาพอากาศ';
};

// Historical Weather API
const HISTORICAL_API_URL = 'https://archive-api.open-meteo.com/v1/archive';

// Thai month names
export const THAI_MONTH_NAMES = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
  'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
];

export const THAI_MONTH_NAMES_FULL = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

// Storm weather codes (thunderstorm, heavy rain, etc.)
const STORM_CODES = [65, 82, 95, 96, 99]; // Heavy rain, violent showers, thunderstorms
const RAIN_CODES = [61, 63, 65, 80, 81, 82, 95, 96, 99];

// Determine storm severity
const getStormSeverity = (code: number, precipitation: number, windSpeed: number): 'low' | 'medium' | 'high' => {
  if (code >= 95 || precipitation > 50 || windSpeed > 60) return 'high';
  if (code >= 80 || precipitation > 20 || windSpeed > 40) return 'medium';
  return 'low';
};

// Format date for API
const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

// Fetch historical weather data from Open-Meteo Archive API
export const fetchHistoricalWeather = async (
  location: Location,
  startDate: Date,
  endDate: Date
): Promise<HistoricalWeatherData> => {
  const params = new URLSearchParams({
    latitude: location.lat.toString(),
    longitude: location.lon.toString(),
    start_date: formatDate(startDate),
    end_date: formatDate(endDate),
    daily: 'temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum,weather_code,wind_speed_10m_max',
    timezone: 'Asia/Bangkok',
  });

  const response = await fetch(`${HISTORICAL_API_URL}?${params}`);

  if (!response.ok) {
    throw new Error(`Failed to fetch historical weather data: ${response.statusText}`);
  }

  const data: OpenMeteoHistoricalResponse = await response.json();

  // Transform daily data
  const dailyData: HistoricalDayData[] = data.daily.time.map((dateStr, index) => ({
    date: dateStr,
    tempMax: Math.round(data.daily.temperature_2m_max[index]),
    tempMin: Math.round(data.daily.temperature_2m_min[index]),
    tempMean: Math.round(data.daily.temperature_2m_mean[index]),
    precipitation: data.daily.precipitation_sum[index] || 0,
    weatherCode: data.daily.weather_code[index],
    windSpeedMax: Math.round(data.daily.wind_speed_10m_max[index]),
  }));

  // Calculate monthly summaries
  const monthlyMap = new Map<string, HistoricalDayData[]>();
  dailyData.forEach(day => {
    const monthKey = day.date.substring(0, 7); // YYYY-MM
    if (!monthlyMap.has(monthKey)) {
      monthlyMap.set(monthKey, []);
    }
    monthlyMap.get(monthKey)!.push(day);
  });

  const monthlySummary: HistoricalMonthSummary[] = [];
  monthlyMap.forEach((days, monthKey) => {
    const [year, month] = monthKey.split('-').map(Number);
    const avgTempMax = Math.round(days.reduce((sum, d) => sum + d.tempMax, 0) / days.length);
    const avgTempMin = Math.round(days.reduce((sum, d) => sum + d.tempMin, 0) / days.length);
    const totalPrecipitation = Math.round(days.reduce((sum, d) => sum + d.precipitation, 0));
    const rainyDays = days.filter(d => RAIN_CODES.includes(d.weatherCode) || d.precipitation > 1).length;
    const stormDays = days.filter(d => STORM_CODES.includes(d.weatherCode)).length;

    monthlySummary.push({
      month,
      year,
      avgTempMax,
      avgTempMin,
      totalPrecipitation,
      rainyDays,
      stormDays,
    });
  });

  // Sort by date
  monthlySummary.sort((a, b) => {
    if (a.year !== b.year) return a.year - b.year;
    return a.month - b.month;
  });

  // Extract storm events
  const stormEvents: StormEvent[] = dailyData
    .filter(day => STORM_CODES.includes(day.weatherCode) || day.precipitation > 30 || day.windSpeedMax > 50)
    .map(day => ({
      date: day.date,
      weatherCode: day.weatherCode,
      description: getWeatherDescription(day.weatherCode),
      precipitation: day.precipitation,
      windSpeed: day.windSpeedMax,
      severity: getStormSeverity(day.weatherCode, day.precipitation, day.windSpeedMax),
    }));

  return {
    location,
    dailyData,
    monthlySummary,
    stormEvents,
    dateRange: {
      start: formatDate(startDate),
      end: formatDate(endDate),
    },
  };
};

// Get historical data for past 12 months
export const fetchLast12MonthsWeather = async (location: Location): Promise<HistoricalWeatherData> => {
  const endDate = new Date();
  endDate.setDate(endDate.getDate() - 1); // Yesterday (API doesn't have today's full data)

  const startDate = new Date(endDate);
  startDate.setFullYear(startDate.getFullYear() - 1);

  return fetchHistoricalWeather(location, startDate, endDate);
};
