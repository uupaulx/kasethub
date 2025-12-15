import { useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  MapPin, Search, RefreshCw, ArrowUpDown, ArrowUp, ArrowDown,
  Cloud, Sun, CloudSun, CloudFog, CloudLightning, CloudRain, Droplets
} from "lucide-react";
import { useAllProvincesWeather } from "@/hooks/useWeather";

// Get weather icon component based on weather code
const getWeatherIcon = (code: number, className: string = "w-4 h-4") => {
  if (code === 0 || code === 1) return <Sun className={`${className} text-amber-500`} />;
  if (code === 2) return <CloudSun className={`${className} text-sky-400`} />;
  if (code === 3) return <Cloud className={`${className} text-slate-400`} />;
  if (code === 45 || code === 48) return <CloudFog className={`${className} text-slate-300`} />;
  if (code >= 51 && code <= 55) return <CloudRain className={`${className} text-blue-400`} />;
  if (code >= 61 && code <= 65) return <CloudRain className={`${className} text-blue-500`} />;
  if (code >= 80 && code <= 82) return <CloudRain className={`${className} text-blue-600`} />;
  if (code >= 95) return <CloudLightning className={`${className} text-purple-500`} />;
  return <Cloud className={`${className} text-sky-400`} />;
};

// Get heat map color based on temperature
const getTempHeatColor = (temp: number) => {
  if (temp >= 38) return "bg-red-600 text-white";
  if (temp >= 35) return "bg-orange-500 text-white";
  if (temp >= 32) return "bg-amber-400 text-slate-900";
  if (temp >= 28) return "bg-yellow-300 text-slate-900";
  if (temp >= 24) return "bg-green-300 text-slate-900";
  if (temp >= 20) return "bg-teal-300 text-slate-900";
  return "bg-blue-300 text-slate-900";
};

// Get heat map color based on rain probability
const getRainHeatColor = (prob: number) => {
  if (prob >= 80) return "bg-blue-700 text-white";
  if (prob >= 60) return "bg-blue-500 text-white";
  if (prob >= 40) return "bg-blue-300 text-slate-900";
  if (prob >= 20) return "bg-blue-100 text-slate-700";
  return "bg-slate-50 text-slate-600";
};

type SortField = 'name' | 'temp';
type SortDirection = 'asc' | 'desc';

export const AllProvincesForecastTable = () => {
  const [isEnabled, setIsEnabled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [viewMode, setViewMode] = useState<'temp' | 'rain'>('temp');

  const { data, isLoading, loadedCount, totalCount, progress, refetchAll } = useAllProvincesWeather({
    enabled: isEnabled,
  });

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const filteredAndSortedData = useMemo(() => {
    let filtered = data;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.location.nameTh.toLowerCase().includes(query) ||
          item.location.name.toLowerCase().includes(query)
      );
    }

    return [...filtered].sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'name':
          comparison = a.location.nameTh.localeCompare(b.location.nameTh, 'th');
          break;
        case 'temp':
          comparison = (a.weather?.current.temperature || 0) - (b.weather?.current.temperature || 0);
          break;
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [data, searchQuery, sortField, sortDirection]);

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="w-3 h-3 opacity-40" />;
    return sortDirection === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />;
  };

  // Get day names for header
  const dayNames = ['วันนี้', 'พรุ่งนี้'];
  const today = new Date();
  for (let i = 2; i < 7; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    const dayName = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'][date.getDay()];
    dayNames.push(dayName);
  }

  if (!isEnabled) {
    return (
      <Card className="p-8 text-center">
        <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-sky-100 to-blue-100 rounded-full flex items-center justify-center">
          <Sun className="w-8 h-8 text-amber-500" />
        </div>
        <h3 className="font-semibold text-slate-800 mb-2">พยากรณ์ล่วงหน้า 7 วัน</h3>
        <p className="text-sm text-slate-500 mb-4">
          Heat Map แสดงอุณหภูมิและโอกาสฝนของ 77 จังหวัด
        </p>
        <Button
          onClick={() => setIsEnabled(true)}
          className="bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          โหลดข้อมูลพยากรณ์
        </Button>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-gradient-to-r from-sky-50 to-blue-50">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-sky-500 to-blue-600 rounded-lg flex items-center justify-center">
              <Sun className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">พยากรณ์ล่วงหน้า 7 วัน</h3>
              <p className="text-xs text-slate-500">
                {isLoading ? `กำลังโหลด ${loadedCount}/${totalCount} จังหวัด (${progress}%)` : `${data.length} จังหวัด`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex bg-slate-100 rounded-lg p-0.5">
              <button
                onClick={() => setViewMode('temp')}
                className={`px-3 py-1 text-xs rounded-md transition-all ${viewMode === 'temp' ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}
              >
                🌡️ อุณหภูมิ
              </button>
              <button
                onClick={() => setViewMode('rain')}
                className={`px-3 py-1 text-xs rounded-md transition-all ${viewMode === 'rain' ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}
              >
                🌧️ โอกาสฝน
              </button>
            </div>
            <div className="relative flex-1 sm:w-40">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                type="text"
                placeholder="ค้นหา..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-8 text-sm"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetchAll()}
              disabled={isLoading}
              className="h-8"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>

        {/* Progress bar */}
        {isLoading && (
          <div className="mt-3">
            <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-sky-500 to-blue-600 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {viewMode === 'temp' ? (
            <>
              <span className="text-slate-500">อุณหภูมิ:</span>
              <span className="px-2 py-0.5 rounded bg-blue-300">≤20°</span>
              <span className="px-2 py-0.5 rounded bg-teal-300">20-24°</span>
              <span className="px-2 py-0.5 rounded bg-green-300">24-28°</span>
              <span className="px-2 py-0.5 rounded bg-yellow-300">28-32°</span>
              <span className="px-2 py-0.5 rounded bg-amber-400">32-35°</span>
              <span className="px-2 py-0.5 rounded bg-orange-500 text-white">35-38°</span>
              <span className="px-2 py-0.5 rounded bg-red-600 text-white">≥38°</span>
            </>
          ) : (
            <>
              <span className="text-slate-500">โอกาสฝน:</span>
              <span className="px-2 py-0.5 rounded bg-slate-50">0-20%</span>
              <span className="px-2 py-0.5 rounded bg-blue-100">20-40%</span>
              <span className="px-2 py-0.5 rounded bg-blue-300">40-60%</span>
              <span className="px-2 py-0.5 rounded bg-blue-500 text-white">60-80%</span>
              <span className="px-2 py-0.5 rounded bg-blue-700 text-white">≥80%</span>
            </>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left p-2 sticky left-0 bg-slate-50 z-10 min-w-[120px]">
                <button
                  onClick={() => handleSort('name')}
                  className="flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  จังหวัด <SortIcon field="name" />
                </button>
              </th>
              {dayNames.map((day, i) => (
                <th key={i} className="text-center p-2 min-w-[60px]">
                  <span className="text-xs font-semibold text-slate-600">{day}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading && data.length === 0 ? (
              [...Array(10)].map((_, i) => (
                <tr key={i} className="border-b border-slate-100">
                  <td className="p-2"><Skeleton className="h-6 w-20" /></td>
                  {[...Array(7)].map((_, j) => (
                    <td key={j} className="p-1"><Skeleton className="h-10 w-full" /></td>
                  ))}
                </tr>
              ))
            ) : filteredAndSortedData.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-8 text-center text-slate-500">
                  ไม่พบจังหวัดที่ค้นหา
                </td>
              </tr>
            ) : (
              filteredAndSortedData.map((item) => {
                const weather = item.weather;
                if (!weather) return null;

                return (
                  <tr key={item.location.name} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="p-2 sticky left-0 bg-white z-10">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
                        <span className="font-medium text-slate-700 text-xs truncate max-w-[100px]">
                          {item.location.nameTh}
                        </span>
                      </div>
                    </td>
                    {weather.forecast.slice(0, 7).map((day, index) => {
                      const heatColor = viewMode === 'temp'
                        ? getTempHeatColor(day.tempMax)
                        : getRainHeatColor(day.precipitationProbability);

                      return (
                        <td key={index} className="p-1">
                          <div className={`rounded-lg p-1.5 text-center ${heatColor} transition-colors`}>
                            <div className="flex items-center justify-center mb-0.5">
                              {getWeatherIcon(day.weatherCode, "w-4 h-4")}
                            </div>
                            {viewMode === 'temp' ? (
                              <div className="text-xs font-semibold">{day.tempMax}°</div>
                            ) : (
                              <div className="text-xs font-semibold flex items-center justify-center gap-0.5">
                                <Droplets className="w-3 h-3" />
                                {day.precipitationProbability}%
                              </div>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Summary */}
      {data.length > 0 && (
        <div className="p-3 bg-slate-50 border-t border-slate-200">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-sm">
            <div className="bg-white rounded-lg p-2">
              <div className="text-lg font-bold text-orange-600">
                {Math.max(...data.flatMap(d => d.weather?.forecast.map(f => f.tempMax) || [0]))}°C
              </div>
              <div className="text-xs text-slate-500">สูงสุด 7 วัน</div>
            </div>
            <div className="bg-white rounded-lg p-2">
              <div className="text-lg font-bold text-blue-600">
                {Math.min(...data.flatMap(d => d.weather?.forecast.map(f => f.tempMin) || [100]))}°C
              </div>
              <div className="text-xs text-slate-500">ต่ำสุด 7 วัน</div>
            </div>
            <div className="bg-white rounded-lg p-2">
              <div className="text-lg font-bold text-sky-600">
                {data.filter(d => d.weather?.forecast.some(f => f.precipitationProbability > 50)).length}
              </div>
              <div className="text-xs text-slate-500">จังหวัดมีฝน</div>
            </div>
            <div className="bg-white rounded-lg p-2">
              <div className="text-lg font-bold text-slate-600">
                {Math.round(data.reduce((sum, d) => sum + (d.weather?.forecast[0]?.tempMax || 0), 0) / data.length)}°C
              </div>
              <div className="text-xs text-slate-500">เฉลี่ยวันนี้</div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};
