import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BackToTop } from "@/components/BackToTop";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  Cloud, Droplets, Wind, Sun, MapPin, Calendar, RefreshCw, AlertCircle,
  CloudRain, CloudSun, CloudFog, CloudLightning, History, TrendingUp,
  Zap, ThermometerSun, Search, Navigation, X, Thermometer, Eye, Umbrella,
  Sunrise, Sunset, Gauge, Waves, BarChart2, CalendarDays, Activity, Clock
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState, useMemo, useEffect, useRef } from "react";
import { useWeather, useHistoricalWeather, THAI_LOCATIONS, THAI_MONTH_NAMES } from "@/hooks/useWeather";
import { AllProvincesForecastTable } from "@/components/weather/AllProvincesTable";
import { AllProvincesHistoricalTable } from "@/components/weather/AllProvincesHistoricalTable";
import { getWeatherDescription, findNearestProvince } from "@/services/weatherApi";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  BarChart,
  Bar,
  Tooltip,
  Legend,
  ComposedChart,
  Area,
  AreaChart,
  ReferenceLine,
  Label,
} from "recharts";

// Get weather icon component based on weather code
const getWeatherIcon = (code: number, className: string = "w-12 h-12") => {
  // Clear
  if (code === 0 || code === 1) return <Sun className={`${className} text-amber-500`} />;
  // Partly cloudy
  if (code === 2) return <CloudSun className={`${className} text-sky-400`} />;
  // Overcast
  if (code === 3) return <Cloud className={`${className} text-slate-400`} />;
  // Fog
  if (code === 45 || code === 48) return <CloudFog className={`${className} text-slate-300`} />;
  // Drizzle/Light rain
  if (code >= 51 && code <= 55) return <CloudRain className={`${className} text-blue-400`} />;
  // Rain
  if (code >= 61 && code <= 65) return <CloudRain className={`${className} text-blue-500`} />;
  // Rain showers
  if (code >= 80 && code <= 82) return <CloudRain className={`${className} text-blue-600`} />;
  // Thunderstorm
  if (code >= 95) return <CloudLightning className={`${className} text-purple-500`} />;
  // Default
  return <Cloud className={`${className} text-sky-400`} />;
};

// Get weather gradient based on temperature
const getTemperatureGradient = (temp: number) => {
  if (temp >= 35) return "from-orange-500 via-red-500 to-rose-600";
  if (temp >= 30) return "from-amber-400 via-orange-500 to-red-500";
  if (temp >= 25) return "from-sky-400 via-cyan-500 to-teal-500";
  return "from-blue-400 via-indigo-500 to-purple-500";
};

// Get weather background based on code - using darker colors for better contrast
const getWeatherBackground = (code: number) => {
  // Clear/Sunny - warm orange/amber
  if (code === 0 || code === 1) return "from-amber-500 via-orange-600 to-rose-600";
  // Partly cloudy - sky blue to indigo
  if (code === 2) return "from-sky-600 via-blue-700 to-indigo-700";
  // Overcast - slate gray
  if (code === 3) return "from-slate-600 via-slate-700 to-gray-800";
  // Fog - gray blue
  if (code === 45 || code === 48) return "from-slate-500 via-gray-600 to-slate-700";
  // Rain - deep blue
  if (code >= 51 && code <= 82) return "from-blue-600 via-indigo-700 to-slate-800";
  // Storm - purple dark
  if (code >= 95) return "from-purple-700 via-indigo-800 to-slate-900";
  // Default - teal to blue
  return "from-teal-600 via-cyan-700 to-blue-800";
};

const Weather = () => {
  const [location, setLocation] = useState("กรุงเทพมหานคร");
  const [isDetectingLocation, setIsDetectingLocation] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Filter provinces based on search query
  const filteredLocations = useMemo(() => {
    if (!searchQuery.trim()) return THAI_LOCATIONS;
    const query = searchQuery.toLowerCase();
    return THAI_LOCATIONS.filter(
      (loc) =>
        loc.nameTh.toLowerCase().includes(query) ||
        loc.name.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Function to detect location
  const detectLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("เบราว์เซอร์ไม่รองรับการระบุตำแหน่ง");
      setIsDetectingLocation(false);
      return;
    }

    setIsDetectingLocation(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const nearestProvince = findNearestProvince(latitude, longitude);
        setLocation(nearestProvince.nameTh);
        setIsDetectingLocation(false);
        setSearchQuery("");
      },
      (error) => {
        console.log("Geolocation error:", error.message);
        setLocationError(error.code === 1 ? "ผู้ใช้ปฏิเสธการเข้าถึงตำแหน่ง" : "ไม่สามารถระบุตำแหน่งได้");
        setIsDetectingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  // Auto-detect user's location on mount
  useEffect(() => {
    detectLocation();
  }, []);

  const { data: weatherData, isLoading, isError, error, refetch, isFetching } = useWeather(location);
  const { data: historicalData, isLoading: isHistoricalLoading, isError: isHistoricalError } = useHistoricalWeather(location);

  // Prepare chart data for historical weather
  const monthlyChartData = useMemo(() => {
    if (!historicalData?.monthlySummary) return [];
    return historicalData.monthlySummary.map((month) => ({
      name: `${THAI_MONTH_NAMES[month.month - 1].slice(0, 3)}`,
      fullName: `${THAI_MONTH_NAMES[month.month - 1]} ${month.year}`,
      tempMax: month.avgTempMax,
      tempMin: month.avgTempMin,
      precipitation: month.totalPrecipitation,
      rainyDays: month.rainyDays,
      stormDays: month.stormDays,
    }));
  }, [historicalData]);

  // Calculate statistics
  const stats = useMemo(() => {
    if (!historicalData) return null;
    const { monthlySummary, stormEvents } = historicalData;
    const totalRainyDays = monthlySummary.reduce((sum, m) => sum + m.rainyDays, 0);
    const totalStormDays = monthlySummary.reduce((sum, m) => sum + m.stormDays, 0);
    const totalPrecipitation = monthlySummary.reduce((sum, m) => sum + m.totalPrecipitation, 0);
    const avgTemp = Math.round(monthlySummary.reduce((sum, m) => sum + (m.avgTempMax + m.avgTempMin) / 2, 0) / monthlySummary.length);
    const highSeverityStorms = stormEvents.filter(e => e.severity === 'high').length;

    // Find wettest and driest months
    const wettestMonth = monthlySummary.reduce((max, m) => m.totalPrecipitation > max.totalPrecipitation ? m : max);
    const driestMonth = monthlySummary.reduce((min, m) => m.totalPrecipitation < min.totalPrecipitation ? m : min);
    const hottestMonth = monthlySummary.reduce((max, m) => m.avgTempMax > max.avgTempMax ? m : max);

    return {
      totalRainyDays,
      totalStormDays,
      totalPrecipitation,
      avgTemp,
      highSeverityStorms,
      wettestMonth: THAI_MONTH_NAMES[wettestMonth.month - 1],
      driestMonth: THAI_MONTH_NAMES[driestMonth.month - 1],
      hottestMonth: THAI_MONTH_NAMES[hottestMonth.month - 1],
      wettestAmount: wettestMonth.totalPrecipitation,
      hottestTemp: hottestMonth.avgTempMax
    };
  }, [historicalData]);

  // Get hourly data for selected day
  const selectedDayHourlyData = useMemo(() => {
    if (!weatherData?.hourlyForecast || !weatherData?.forecast[selectedDayIndex]) return [];

    const selectedDate = weatherData.forecast[selectedDayIndex].date;
    const selectedDateStr = selectedDate.toISOString().split('T')[0];

    return weatherData.hourlyForecast.filter(hour => {
      const hourDateStr = hour.time.toISOString().split('T')[0];
      return hourDateStr === selectedDateStr;
    });
  }, [weatherData, selectedDayIndex]);

  // Chart data for hourly forecast
  const hourlyChartData = useMemo(() => {
    return selectedDayHourlyData.map(hour => ({
      time: hour.hour.replace(':00', ''),
      temp: hour.temperature,
      rain: hour.precipitationProbability,
      weatherCode: hour.weatherCode,
    }));
  }, [selectedDayHourlyData]);

  // Current hour for reference line (only for today)
  const currentHourStr = useMemo(() => {
    if (selectedDayIndex !== 0) return null;
    const now = new Date();
    return now.getHours().toString().padStart(2, '0');
  }, [selectedDayIndex]);

  // Find min/max temps for labels
  const tempExtremes = useMemo(() => {
    if (hourlyChartData.length === 0) return { maxIdx: -1, minIdx: -1 };
    let maxTemp = -Infinity, minTemp = Infinity;
    let maxIdx = 0, minIdx = 0;
    hourlyChartData.forEach((d, i) => {
      if (d.temp > maxTemp) { maxTemp = d.temp; maxIdx = i; }
      if (d.temp < minTemp) { minTemp = d.temp; minIdx = i; }
    });
    return { maxIdx, minIdx };
  }, [hourlyChartData]);

  // Format last updated time
  const formatLastUpdated = (date: Date) => {
    return date.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
  };

  // Get current date info
  const currentDate = new Date();
  const currentDateStr = currentDate.toLocaleDateString('th-TH', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <main className="pt-16">
        {/* Hero Section with Current Weather */}
        <section className={`relative bg-gradient-to-br ${weatherData ? getWeatherBackground(weatherData.current.weatherCode) : 'from-sky-400 via-blue-500 to-indigo-500'} text-white overflow-hidden`}>
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-10 left-10 w-64 h-64 bg-white rounded-full blur-3xl" />
            <div className="absolute bottom-10 right-10 w-96 h-96 bg-white rounded-full blur-3xl" />
            <div className="absolute top-1/2 left-1/2 w-48 h-48 bg-white rounded-full blur-3xl" />
          </div>

          <div className="container px-4 sm:px-6 lg:px-8 py-8 sm:py-12 relative z-10">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
              <div>
                <div className="flex items-center gap-2 text-white/80 text-sm mb-1">
                  <Cloud className="w-4 h-4" />
                  <span>พยากรณ์อากาศ</span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-bold">สภาพอากาศวันนี้</h1>
                <p className="text-white/70 text-sm mt-1">{currentDateStr}</p>
              </div>

              {/* Location Selector */}
              <div className="flex items-center gap-2">
                <div className="relative">
                  {isDetectingLocation ? (
                    <div className="flex items-center gap-2 text-white/80 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span className="text-sm">กำลังระบุตำแหน่ง...</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                      <MapPin className="w-4 h-4" />
                      <span className="font-medium">{location}</span>
                    </div>
                  )}
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={detectLocation}
                  disabled={isDetectingLocation}
                  className="bg-white/20 hover:bg-white/30 text-white rounded-full"
                  title="ตรวจจับตำแหน่ง"
                >
                  <Navigation className={`w-4 h-4 ${isDetectingLocation ? 'animate-pulse' : ''}`} />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => refetch()}
                  disabled={isFetching}
                  className="bg-white/20 hover:bg-white/30 text-white rounded-full"
                  title="รีเฟรช"
                >
                  <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
                </Button>
              </div>
            </div>

            {/* Loading State */}
            {isLoading && (
              <div className="flex items-center justify-center py-16">
                <div className="text-center">
                  <RefreshCw className="w-12 h-12 animate-spin mx-auto mb-4 text-white/60" />
                  <p className="text-white/80">กำลังโหลดข้อมูลสภาพอากาศ...</p>
                </div>
              </div>
            )}

            {/* Error State */}
            {isError && (
              <Card className="p-6 bg-white/10 backdrop-blur-sm border-white/20">
                <div className="flex items-center gap-4">
                  <AlertCircle className="w-8 h-8 text-white" />
                  <div>
                    <h3 className="font-semibold">ไม่สามารถโหลดข้อมูลได้</h3>
                    <p className="text-sm text-white/70">{error?.message || 'กรุณาลองใหม่อีกครั้ง'}</p>
                  </div>
                  <Button variant="secondary" onClick={() => refetch()} className="ml-auto">
                    ลองใหม่
                  </Button>
                </div>
              </Card>
            )}

            {/* Current Weather Display (keep visible during refetch) */}
            {weatherData && (
              <div className="grid lg:grid-cols-2 gap-6 sm:gap-8">
                {/* Main Temperature */}
                <div className="text-center lg:text-left">
                  <div className="flex items-center justify-center lg:justify-start gap-4 sm:gap-6">
                    <div>
                      {getWeatherIcon(weatherData.current.weatherCode, "w-20 h-20 sm:w-28 sm:h-28")}
                    </div>
                    <div>
                      <div className="text-6xl sm:text-8xl font-bold tracking-tighter">
                        {weatherData.current.temperature}
                        <span className="text-3xl sm:text-4xl font-normal text-white/70">°C</span>
                      </div>
                      <div className="text-lg sm:text-xl text-white/80 mt-1">
                        {getWeatherDescription(weatherData.current.weatherCode)}
                      </div>
                    </div>
                  </div>

                  {/* Update time */}
                  {weatherData && (
                    <div className="mt-4 text-sm text-white/60">
                      อัปเดตเมื่อ {formatLastUpdated(weatherData.lastUpdated)}
                    </div>
                  )}
                </div>

                {/* Weather Stats Grid */}
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  <div className="bg-white/25 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/20">
                    <div className="flex items-center gap-2 text-white/90 mb-2">
                      <Droplets className="w-5 h-5" />
                      <span className="text-sm font-medium">ความชื้น</span>
                    </div>
                    <div className="text-2xl sm:text-3xl font-bold">{weatherData.current.humidity}%</div>
                    <div className="mt-2 h-2 bg-white/30 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-white rounded-full transition-all"
                        style={{ width: `${weatherData.current.humidity}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-white/25 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/20">
                    <div className="flex items-center gap-2 text-white/90 mb-2">
                      <Wind className="w-5 h-5" />
                      <span className="text-sm font-medium">ความเร็วลม</span>
                    </div>
                    <div className="text-2xl sm:text-3xl font-bold">{weatherData.current.windSpeed}</div>
                    <div className="text-white/80 text-sm">km/h</div>
                  </div>

                  <div className="bg-white/25 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/20">
                    <div className="flex items-center gap-2 text-white/90 mb-2">
                      <CloudRain className="w-5 h-5" />
                      <span className="text-sm font-medium">ปริมาณฝน</span>
                    </div>
                    <div className="text-2xl sm:text-3xl font-bold">{weatherData.current.precipitation}</div>
                    <div className="text-white/80 text-sm">มิลลิเมตร</div>
                  </div>

                  <div className="bg-white/25 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/20">
                    <div className="flex items-center gap-2 text-white/90 mb-2">
                      <Umbrella className="w-5 h-5" />
                      <span className="text-sm font-medium">โอกาสฝนตก</span>
                    </div>
                    <div className="text-2xl sm:text-3xl font-bold">
                      {weatherData.forecast[0]?.precipitationProbability || 0}%
                    </div>
                    <div className="text-white/80 text-sm">วันนี้</div>
                  </div>
                </div>
              </div>
            )}

            {/* Big Stats Summary (keep visible during refetch) */}
            {weatherData && (
              <div className="grid grid-cols-3 gap-3 sm:gap-4 mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-white/30">
                <div className="text-center bg-white/10 rounded-xl py-3 px-2">
                  <div className="text-3xl sm:text-4xl font-bold">{THAI_LOCATIONS.length}</div>
                  <div className="text-white/80 text-sm">จังหวัด</div>
                </div>
                <div className="text-center bg-white/10 rounded-xl py-3 px-2">
                  <div className="text-3xl sm:text-4xl font-bold">7</div>
                  <div className="text-white/80 text-sm">วันพยากรณ์</div>
                </div>
                <div className="text-center bg-white/10 rounded-xl py-3 px-2">
                  <div className="text-3xl sm:text-4xl font-bold">12</div>
                  <div className="text-white/80 text-sm">เดือนย้อนหลัง</div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Sticky Location Bar - Compact (keep visible during refetch) */}
        {weatherData && (
          <div className={`sticky-filter bg-white/95 backdrop-blur-sm border-b border-slate-200/50 shadow-sm transition-opacity ${isFetching ? 'opacity-70' : ''}`}>
            <div className="container px-4 sm:px-6 lg:px-8 py-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-7 h-7 rounded-lg bg-gradient-to-br from-sky-400 to-blue-500 flex items-center justify-center flex-shrink-0 ${isFetching ? 'animate-pulse' : ''}`}>
                    {getWeatherIcon(weatherData.current.weatherCode, "w-4 h-4 text-white")}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
                      <span className="font-semibold text-slate-700 text-sm truncate">{location}</span>
                      <span className="text-slate-400 text-xs">•</span>
                      <span className="text-sm text-slate-600 font-medium">{weatherData.current.temperature}°C</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="relative" ref={dropdownRef}>
                    <button
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className="group flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white rounded-full text-xs font-medium shadow-md hover:shadow-lg transition-all animate-pulse hover:animate-none ring-2 ring-sky-300/50"
                    >
                      <MapPin className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                      <span>เปลี่ยนจังหวัด</span>
                      <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                    </button>
                    {isDropdownOpen && (
                      <div className="absolute z-50 top-full mt-2 right-0 w-72 max-w-[90vw] bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden">
                        <div className="p-2 border-b border-slate-100">
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <Input
                              type="text"
                              placeholder="ค้นหาจังหวัด..."
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              className="pl-9 text-slate-900"
                              autoFocus
                            />
                          </div>
                        </div>
                        <div className="max-h-48 overflow-auto">
                          {filteredLocations.length === 0 ? (
                            <div className="p-4 text-sm text-slate-500 text-center">ไม่พบจังหวัดที่ค้นหา</div>
                          ) : (
                            filteredLocations.map((loc) => (
                              <button
                                key={loc.name}
                                onClick={() => {
                                  setLocation(loc.nameTh);
                                  setSearchQuery("");
                                  setIsDropdownOpen(false);
                                }}
                                className={`w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-between ${
                                  location === loc.nameTh ? "bg-sky-50 text-sky-700 font-medium" : ""
                                }`}
                              >
                                <span>{loc.nameTh}</span>
                                {location === loc.nameTh && <MapPin className="w-4 h-4 text-sky-500" />}
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => refetch()}
                    disabled={isFetching}
                    className="h-7 w-7 rounded-full"
                    title="รีเฟรช"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 7-Day Forecast Section with Hourly (keep visible during refetch) */}
        {weatherData && (
          <section className="container px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            {/* Section Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-sky-400 to-blue-500 rounded-xl flex items-center justify-center shadow-md">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-800">พยากรณ์อากาศ</h2>
                  <p className="text-xs sm:text-sm text-slate-500">เลือกวันเพื่อดูรายละเอียด</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl sm:text-3xl font-bold text-slate-800">{weatherData.forecast[selectedDayIndex].tempMax}°</div>
                <div className="text-xs text-slate-500">{selectedDayIndex === 0 ? 'วันนี้' : weatherData.forecast[selectedDayIndex].dayName}</div>
              </div>
            </div>

            {/* Day Selector - Full Width Grid */}
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mb-4">
              {weatherData.forecast.map((day, index) => {
                const isSelected = selectedDayIndex === index;
                const isRainy = day.precipitationProbability > 60;

                return (
                  <button
                    key={index}
                    onClick={() => setSelectedDayIndex(index)}
                    className={`flex flex-col items-center gap-0.5 sm:gap-1 py-2 sm:py-3 px-1 sm:px-2 rounded-xl transition-all ${
                      isSelected
                        ? 'bg-sky-500 text-white shadow-lg'
                        : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
                    }`}
                  >
                    <span className={`text-[10px] sm:text-xs font-medium ${isSelected ? 'text-sky-100' : 'text-slate-500'}`}>
                      {index === 0 ? 'วันนี้' : day.dayName}
                    </span>
                    {getWeatherIcon(day.weatherCode, `w-6 h-6 sm:w-8 sm:h-8`)}
                    <div className="flex flex-col sm:flex-row items-center gap-0 sm:gap-0.5">
                      <span className={`text-sm sm:text-base font-bold ${isSelected ? 'text-white' : 'text-slate-700'}`}>{day.tempMax}°</span>
                      <span className={`text-[10px] sm:text-xs ${isSelected ? 'text-sky-200' : 'text-slate-400'}`}>{day.tempMin}°</span>
                    </div>
                    {isRainy && (
                      <div className={`text-[9px] flex items-center gap-0.5 ${isSelected ? 'text-sky-100' : 'text-blue-500'}`}>
                        <Droplets className="w-2.5 h-2.5" />
                        {day.precipitationProbability}%
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Hourly Forecast Card */}
            <Card className="p-4 sm:p-6 bg-gradient-to-br from-white to-slate-50 border-slate-200 shadow-sm">
              {/* Card Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-500" />
                  <span className="text-sm font-medium text-slate-600">
                    รายชั่วโมง
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  {selectedDayIndex === 0 && (
                    <span className="flex items-center gap-1 px-2 py-0.5 bg-sky-100 text-sky-600 rounded-full">
                      <span className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-pulse"></span>
                      Live
                    </span>
                  )}
                  <span>
                    {weatherData.forecast[selectedDayIndex].date.toLocaleDateString('th-TH', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short'
                    })}
                  </span>
                </div>
              </div>

              {/* Temperature Chart */}
              <div className="h-44 sm:h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={hourlyChartData} margin={{ top: 25, right: 10, left: -20, bottom: 5 }}>
                    <defs>
                      <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.05}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} vertical={false} />
                    <XAxis
                      dataKey="time"
                      tick={{ fontSize: 10, fill: '#94a3b8' }}
                      axisLine={false}
                      tickLine={false}
                      interval={2}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: '#94a3b8' }}
                      axisLine={false}
                      tickLine={false}
                      domain={['dataMin - 2', 'dataMax + 2']}
                      tickFormatter={(value) => `${value}°`}
                    />
                    {/* Current Time Reference Line */}
                    {currentHourStr && (
                      <ReferenceLine
                        x={currentHourStr}
                        stroke="#0ea5e9"
                        strokeWidth={2}
                        strokeDasharray="4 4"
                      >
                        <Label value="ตอนนี้" position="top" fill="#0ea5e9" fontSize={10} />
                      </ReferenceLine>
                    )}
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(255,255,255,0.98)',
                        border: 'none',
                        borderRadius: '12px',
                        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.15)',
                        padding: '10px 14px'
                      }}
                      formatter={(value: number, name: string) => {
                        if (name === 'temp') return [`${value}°C`, 'อุณหภูมิ'];
                        return [value, name];
                      }}
                      labelFormatter={(label) => `${label}:00 น.`}
                    />
                    <Area
                      type="monotone"
                      dataKey="temp"
                      stroke="#f59e0b"
                      strokeWidth={2.5}
                      fill="url(#tempGradient)"
                      dot={(props) => {
                        const { cx, cy, index, payload } = props;
                        const isMax = index === tempExtremes.maxIdx;
                        const isMin = index === tempExtremes.minIdx;
                        if (isMax || isMin) {
                          return (
                            <g key={index}>
                              <circle cx={cx} cy={cy} r={4} fill={isMax ? '#f59e0b' : '#3b82f6'} stroke="#fff" strokeWidth={2} />
                              <text x={cx} y={cy - 10} textAnchor="middle" fill={isMax ? '#f59e0b' : '#3b82f6'} fontSize={11} fontWeight="bold">
                                {payload.temp}°
                              </text>
                            </g>
                          );
                        }
                        return <circle key={index} cx={cx} cy={cy} r={2} fill="#f59e0b" opacity={0.5} />;
                      }}
                      activeDot={{ fill: '#f59e0b', strokeWidth: 2, stroke: '#fff', r: 6 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

            </Card>
          </section>
        )}

        {/* Weather Tips Section */}
        {weatherData && (
          <section className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
            <div className="container px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <Sun className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold">คำแนะนำการเกษตร</h2>
                  <p className="text-white/70 text-sm">จากสภาพอากาศปัจจุบัน</p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Temperature tip */}
                <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                      <ThermometerSun className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-semibold">อุณหภูมิ {weatherData.current.temperature}°C</div>
                      <div className="text-xs text-white/70">
                        {weatherData.current.temperature >= 35 ? 'ร้อนจัด' :
                         weatherData.current.temperature >= 28 ? 'ร้อน' : 'เย็นสบาย'}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-white/90">
                    {weatherData.current.temperature >= 35
                      ? 'ควรรดน้ำพืชในช่วงเช้ามืดหรือเย็น เพื่อลดการระเหยของน้ำ และป้องกันใบไหม้'
                      : weatherData.current.temperature >= 28
                      ? 'รดน้ำพืชช่วงเช้าหรือเย็น หลีกเลี่ยงช่วงแดดจัด'
                      : 'อากาศเย็นสบาย เหมาะสำหรับการทำกิจกรรมกลางแจ้ง'}
                  </p>
                </div>

                {/* Humidity tip */}
                <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                      <Droplets className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-semibold">ความชื้น {weatherData.current.humidity}%</div>
                      <div className="text-xs text-white/70">
                        {weatherData.current.humidity >= 70 ? 'สูง' :
                         weatherData.current.humidity >= 50 ? 'ปานกลาง' : 'ต่ำ'}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-white/90">
                    {weatherData.current.humidity >= 70
                      ? 'ความชื้นสูง ระวังโรคพืชจากเชื้อรา ควรตรวจสอบใบพืชเป็นประจำ'
                      : weatherData.current.humidity < 50
                      ? 'ความชื้นต่ำ ควรเพิ่มความถี่ในการรดน้ำ และพรางแสงสำหรับพืชอ่อนแอ'
                      : 'ความชื้นเหมาะสม สภาพดีสำหรับการเจริญเติบโตของพืช'}
                  </p>
                </div>

                {/* Rain forecast tip */}
                <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                      <CloudRain className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-semibold">โอกาสฝน {weatherData.forecast.filter(d => d.precipitationProbability > 40).length} วัน</div>
                      <div className="text-xs text-white/70">ใน 7 วันข้างหน้า</div>
                    </div>
                  </div>
                  <p className="text-sm text-white/90">
                    {weatherData.forecast.some(d => d.precipitationProbability > 60)
                      ? 'มีโอกาสฝนตกสูง วางแผนการให้น้ำและระบายน้ำล่วงหน้า'
                      : weatherData.forecast.some(d => d.precipitationProbability > 40)
                      ? 'มีโอกาสฝนตกปานกลาง เตรียมอุปกรณ์กันฝนไว้'
                      : 'โอกาสฝนตกน้อย ควรเตรียมน้ำสำรองสำหรับการเกษตร'}
                  </p>
                </div>

                {/* Wind tip */}
                {weatherData.current.windSpeed > 15 && (
                  <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                        <Wind className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-semibold">ลมแรง {weatherData.current.windSpeed} km/h</div>
                        <div className="text-xs text-white/70">ควรระวัง</div>
                      </div>
                    </div>
                    <p className="text-sm text-white/90">
                      ลมแรง ควรค้ำยันพืชที่สูงเพื่อป้องกันการหักโค่น และระวังการพ่นสารเคมี
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Historical Weather Section */}
        <section className="container px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
              <History className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-800">สภาพอากาศย้อนหลัง 12 เดือน</h2>
              <p className="text-slate-500 text-sm">วิเคราะห์แนวโน้มเพื่อวางแผนการเกษตร</p>
            </div>
          </div>

          {/* Historical Loading */}
          {isHistoricalLoading && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-2xl" />
              ))}
            </div>
          )}

          {/* Historical Error */}
          {isHistoricalError && (
            <Card className="p-6 bg-red-50 border-red-200 mb-8">
              <div className="flex items-center gap-4">
                <AlertCircle className="w-8 h-8 text-red-500" />
                <div>
                  <h3 className="font-semibold text-red-800">ไม่สามารถโหลดข้อมูลย้อนหลังได้</h3>
                  <p className="text-sm text-red-600">กรุณาลองใหม่อีกครั้ง</p>
                </div>
              </div>
            </Card>
          )}

          {/* Historical Data with Tabs */}
          {historicalData && !isHistoricalLoading && stats && (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-6 bg-slate-100 p-1 rounded-xl">
                <TabsTrigger value="overview" className="flex items-center gap-2 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <Activity className="w-4 h-4" />
                  <span className="hidden sm:inline">ภาพรวม</span>
                </TabsTrigger>
                <TabsTrigger value="charts" className="flex items-center gap-2 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <BarChart2 className="w-4 h-4" />
                  <span className="hidden sm:inline">กราฟ</span>
                </TabsTrigger>
                <TabsTrigger value="events" className="flex items-center gap-2 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <CalendarDays className="w-4 h-4" />
                  <span className="hidden sm:inline">เหตุการณ์</span>
                </TabsTrigger>
              </TabsList>

              {/* Overview Tab */}
              <TabsContent value="overview" className="space-y-6">
                {/* Key Insights Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
                  <Card className="p-4 bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
                    <div className="flex items-center gap-2 mb-2">
                      <ThermometerSun className="w-5 h-5 text-amber-600" />
                      <span className="text-xs text-amber-700 font-medium">อุณหภูมิเฉลี่ย</span>
                    </div>
                    <div className="text-2xl sm:text-3xl font-bold text-amber-700">{stats.avgTemp}°C</div>
                    <div className="text-xs text-amber-600 mt-1">ตลอด 12 เดือน</div>
                  </Card>

                  <Card className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
                    <div className="flex items-center gap-2 mb-2">
                      <Droplets className="w-5 h-5 text-blue-600" />
                      <span className="text-xs text-blue-700 font-medium">ฝนรวม</span>
                    </div>
                    <div className="text-2xl sm:text-3xl font-bold text-blue-700">{stats.totalPrecipitation.toLocaleString()}</div>
                    <div className="text-xs text-blue-600 mt-1">มิลลิเมตร</div>
                  </Card>

                  <Card className="p-4 bg-gradient-to-br from-sky-50 to-blue-50 border-sky-200">
                    <div className="flex items-center gap-2 mb-2">
                      <CloudRain className="w-5 h-5 text-sky-600" />
                      <span className="text-xs text-sky-700 font-medium">วันฝนตก</span>
                    </div>
                    <div className="text-2xl sm:text-3xl font-bold text-sky-700">{stats.totalRainyDays}</div>
                    <div className="text-xs text-sky-600 mt-1">วัน</div>
                  </Card>

                  <Card className="p-4 bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200">
                    <div className="flex items-center gap-2 mb-2">
                      <CloudLightning className="w-5 h-5 text-purple-600" />
                      <span className="text-xs text-purple-700 font-medium">วันพายุ</span>
                    </div>
                    <div className="text-2xl sm:text-3xl font-bold text-purple-700">{stats.totalStormDays}</div>
                    <div className="text-xs text-purple-600 mt-1">วัน</div>
                  </Card>

                  <Card className="p-4 bg-gradient-to-br from-red-50 to-rose-50 border-red-200 col-span-2 lg:col-span-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Zap className="w-5 h-5 text-red-600" />
                      <span className="text-xs text-red-700 font-medium">พายุรุนแรง</span>
                    </div>
                    <div className="text-2xl sm:text-3xl font-bold text-red-700">{stats.highSeverityStorms}</div>
                    <div className="text-xs text-red-600 mt-1">ครั้ง</div>
                  </Card>
                </div>

                {/* Weather Insights */}
                <div className="grid sm:grid-cols-3 gap-4">
                  <Card className="p-5 bg-white border-slate-200">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Waves className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="text-sm text-slate-500">เดือนฝนมากสุด</div>
                        <div className="font-bold text-slate-800">{stats.wettestMonth}</div>
                      </div>
                    </div>
                    <div className="text-sm text-slate-600">
                      ฝนรวม <span className="font-semibold text-blue-600">{stats.wettestAmount.toFixed(0)} mm</span>
                    </div>
                  </Card>

                  <Card className="p-5 bg-white border-slate-200">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                        <Sun className="w-5 h-5 text-amber-600" />
                      </div>
                      <div>
                        <div className="text-sm text-slate-500">เดือนแห้งแล้งสุด</div>
                        <div className="font-bold text-slate-800">{stats.driestMonth}</div>
                      </div>
                    </div>
                    <div className="text-sm text-slate-600">
                      ต้องเตรียมน้ำสำรอง
                    </div>
                  </Card>

                  <Card className="p-5 bg-white border-slate-200">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                        <Thermometer className="w-5 h-5 text-orange-600" />
                      </div>
                      <div>
                        <div className="text-sm text-slate-500">เดือนร้อนสุด</div>
                        <div className="font-bold text-slate-800">{stats.hottestMonth}</div>
                      </div>
                    </div>
                    <div className="text-sm text-slate-600">
                      อุณหภูมิ <span className="font-semibold text-orange-600">{stats.hottestTemp}°C</span>
                    </div>
                  </Card>
                </div>

                {/* Farming Tips */}
                <Card className="p-5 bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200">
                  <div className="flex items-center gap-2 mb-4">
                    <Sun className="w-5 h-5 text-emerald-600" />
                    <h3 className="font-semibold text-emerald-800">คำแนะนำจากข้อมูลย้อนหลัง</h3>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {stats.totalPrecipitation > 1500 && (
                      <div className="flex gap-3">
                        <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <Droplets className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div>
                          <div className="font-medium text-emerald-800 text-sm">ปริมาณฝนสูง</div>
                          <div className="text-xs text-emerald-700">เหมาะกับพืชที่ต้องการน้ำมาก เช่น ข้าว มันสำปะหลัง</div>
                        </div>
                      </div>
                    )}
                    {stats.totalStormDays > 20 && (
                      <div className="flex gap-3">
                        <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <CloudLightning className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div>
                          <div className="font-medium text-emerald-800 text-sm">พายุบ่อย</div>
                          <div className="text-xs text-emerald-700">เตรียมระบบระบายน้ำ หลีกเลี่ยงพืชสูงช่วงฤดูฝน</div>
                        </div>
                      </div>
                    )}
                    {stats.avgTemp > 30 && (
                      <div className="flex gap-3">
                        <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <ThermometerSun className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div>
                          <div className="font-medium text-emerald-800 text-sm">อากาศร้อน</div>
                          <div className="text-xs text-emerald-700">เหมาะกับพืชเขตร้อน เช่น มะพร้าว ทุเรียน มังคุด</div>
                        </div>
                      </div>
                    )}
                    <div className="flex gap-3">
                      <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <Calendar className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div>
                        <div className="font-medium text-emerald-800 text-sm">วางแผนล่วงหน้า</div>
                        <div className="text-xs text-emerald-700">ใช้ข้อมูลย้อนหลังวางแผนการปลูกในแต่ละฤดู</div>
                      </div>
                    </div>
                  </div>
                </Card>
              </TabsContent>

              {/* Charts Tab */}
              <TabsContent value="charts" className="space-y-6">
                {/* Charts */}
                <div className="grid lg:grid-cols-2 gap-6">
                {/* Temperature Chart */}
                <Card className="p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="w-5 h-5 text-slate-600" />
                    <h3 className="font-semibold text-slate-800">อุณหภูมิและปริมาณฝน</h3>
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={monthlyChartData}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <YAxis yAxisId="temp" orientation="left" tick={{ fontSize: 11 }} domain={[20, 40]} />
                        <YAxis yAxisId="rain" orientation="right" tick={{ fontSize: 11 }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'rgba(255,255,255,0.95)',
                            border: '1px solid #e5e7eb',
                            borderRadius: '12px',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                          }}
                          formatter={(value: number, name: string) => {
                            const labels: Record<string, string> = {
                              tempMax: 'อุณหภูมิสูงสุด',
                              tempMin: 'อุณหภูมิต่ำสุด',
                              precipitation: 'ปริมาณฝน'
                            };
                            const units: Record<string, string> = {
                              tempMax: '°C',
                              tempMin: '°C',
                              precipitation: ' mm'
                            };
                            return [`${value}${units[name] || ''}`, labels[name] || name];
                          }}
                        />
                        <Legend
                          formatter={(value: string) => {
                            const labels: Record<string, string> = {
                              tempMax: 'สูงสุด',
                              tempMin: 'ต่ำสุด',
                              precipitation: 'ฝน'
                            };
                            return <span className="text-xs">{labels[value] || value}</span>;
                          }}
                        />
                        <Area
                          yAxisId="rain"
                          type="monotone"
                          dataKey="precipitation"
                          fill="#93c5fd"
                          stroke="#3b82f6"
                          fillOpacity={0.4}
                        />
                        <Line
                          yAxisId="temp"
                          type="monotone"
                          dataKey="tempMax"
                          stroke="#ef4444"
                          strokeWidth={2}
                          dot={{ fill: '#ef4444', r: 3 }}
                        />
                        <Line
                          yAxisId="temp"
                          type="monotone"
                          dataKey="tempMin"
                          stroke="#22c55e"
                          strokeWidth={2}
                          dot={{ fill: '#22c55e', r: 3 }}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                {/* Rainy Days Chart */}
                <Card className="p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <CloudLightning className="w-5 h-5 text-purple-600" />
                    <h3 className="font-semibold text-slate-800">วันฝนตกและวันพายุ</h3>
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyChartData}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'rgba(255,255,255,0.95)',
                            border: '1px solid #e5e7eb',
                            borderRadius: '12px',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                          }}
                          formatter={(value: number, name: string) => {
                            const labels: Record<string, string> = {
                              rainyDays: 'วันฝนตก',
                              stormDays: 'วันพายุ'
                            };
                            return [`${value} วัน`, labels[name] || name];
                          }}
                        />
                        <Legend
                          formatter={(value: string) => {
                            const labels: Record<string, string> = {
                              rainyDays: 'ฝนตก',
                              stormDays: 'พายุ'
                            };
                            return <span className="text-xs">{labels[value] || value}</span>;
                          }}
                        />
                        <Bar dataKey="rainyDays" fill="#60a5fa" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="stormDays" fill="#a855f7" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
                </div>
              </TabsContent>

              {/* Events Tab */}
              <TabsContent value="events" className="space-y-6">
                {/* Storm Events */}
                {historicalData.stormEvents.length > 0 ? (
                  <Card className="p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <Zap className="w-5 h-5 text-yellow-600" />
                      <h3 className="font-semibold text-slate-800">เหตุการณ์พายุย้อนหลัง</h3>
                      <span className="ml-auto text-sm text-slate-500">
                        {historicalData.stormEvents.length} เหตุการณ์
                      </span>
                    </div>
                    <div className="space-y-2 max-h-[500px] overflow-y-auto">
                      {historicalData.stormEvents.slice().reverse().slice(0, 30).map((event, index) => {
                        const date = new Date(event.date);
                        const formattedDate = date.toLocaleDateString('th-TH', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        });
                        const severityConfig = {
                          low: {
                            bg: 'bg-yellow-50',
                            border: 'border-yellow-200',
                            text: 'text-yellow-800',
                            badge: 'bg-yellow-100 text-yellow-700',
                            label: 'เบา'
                          },
                          medium: {
                            bg: 'bg-orange-50',
                            border: 'border-orange-200',
                            text: 'text-orange-800',
                            badge: 'bg-orange-100 text-orange-700',
                            label: 'ปานกลาง'
                          },
                          high: {
                            bg: 'bg-red-50',
                            border: 'border-red-200',
                            text: 'text-red-800',
                            badge: 'bg-red-100 text-red-700',
                            label: 'รุนแรง'
                          },
                        };
                        const config = severityConfig[event.severity];

                        return (
                          <div
                            key={index}
                            className={`p-3 rounded-xl border ${config.bg} ${config.border} flex flex-wrap items-center gap-3`}
                          >
                            <div className="flex items-center gap-2">
                              <CloudLightning className={`w-4 h-4 ${config.text}`} />
                              <span className={`font-medium text-sm ${config.text}`}>{formattedDate}</span>
                              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${config.badge}`}>
                                {config.label}
                              </span>
                            </div>
                            <span className={`text-sm ${config.text} flex-1`}>{event.description}</span>
                            <div className={`flex items-center gap-3 text-xs ${config.text}`}>
                              <span className="flex items-center gap-1">
                                <Droplets className="w-3.5 h-3.5" />
                                {event.precipitation.toFixed(1)} mm
                              </span>
                              <span className="flex items-center gap-1">
                                <Wind className="w-3.5 h-3.5" />
                                {event.windSpeed} km/h
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    {historicalData.stormEvents.length > 30 && (
                      <p className="text-sm text-slate-500 mt-3 text-center">
                        แสดง 30 จาก {historicalData.stormEvents.length} เหตุการณ์
                      </p>
                    )}
                  </Card>
                ) : (
                  <Card className="p-10 text-center">
                    <div className="w-14 h-14 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center">
                      <CloudSun className="w-7 h-7 text-slate-400" />
                    </div>
                    <h3 className="font-semibold text-slate-700 mb-1">ไม่มีเหตุการณ์พายุ</h3>
                    <p className="text-sm text-slate-500">ไม่พบข้อมูลพายุในช่วง 12 เดือนที่ผ่านมา</p>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          )}
        </section>

        {/* All Provinces Tables - Bottom of page */}
        <section className="container px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-sky-100 rounded-xl flex items-center justify-center">
              <MapPin className="w-5 h-5 text-sky-600" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-800">ภาพรวมทุกจังหวัด</h2>
              <p className="text-slate-500 text-sm">ข้อมูลสภาพอากาศ 77 จังหวัดทั่วประเทศไทย</p>
            </div>
          </div>

          <div className="space-y-6">
            <AllProvincesForecastTable />
            <AllProvincesHistoricalTable />
          </div>
        </section>
      </main>

      <Footer />
      <BackToTop />
    </div>
  );
};

export default Weather;
