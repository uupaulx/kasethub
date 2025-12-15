import { useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  MapPin, Search, RefreshCw, ArrowUpDown, ArrowUp, ArrowDown,
  History, AlertTriangle, CloudRain, CloudLightning, ThermometerSun
} from "lucide-react";
import { useAllProvincesHistorical, THAI_MONTH_NAMES } from "@/hooks/useWeather";

// Heat map colors for temperature
const getTempHeatColor = (temp: number) => {
  if (temp >= 35) return "bg-red-500 text-white";
  if (temp >= 32) return "bg-orange-400 text-white";
  if (temp >= 29) return "bg-amber-300 text-slate-900";
  if (temp >= 26) return "bg-yellow-200 text-slate-900";
  if (temp >= 23) return "bg-green-200 text-slate-900";
  return "bg-teal-200 text-slate-900";
};

// Heat map colors for rain
const getRainHeatColor = (rain: number) => {
  if (rain >= 300) return "bg-blue-700 text-white";
  if (rain >= 200) return "bg-blue-500 text-white";
  if (rain >= 100) return "bg-blue-300 text-slate-900";
  if (rain >= 50) return "bg-blue-100 text-slate-700";
  return "bg-slate-50 text-slate-600";
};

// Heat map colors for storm days
const getStormHeatColor = (days: number) => {
  if (days >= 8) return "bg-purple-600 text-white";
  if (days >= 5) return "bg-purple-400 text-white";
  if (days >= 3) return "bg-purple-200 text-slate-900";
  if (days >= 1) return "bg-purple-100 text-slate-700";
  return "bg-slate-50 text-slate-600";
};

type SortField = 'name' | 'rain';
type SortDirection = 'asc' | 'desc';
type ViewMode = 'temp' | 'rain' | 'storm';

export const AllProvincesHistoricalTable = () => {
  const [isEnabled, setIsEnabled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [viewMode, setViewMode] = useState<ViewMode>('temp');

  const { data, isLoading, loadedCount, totalCount, progress, refetchAll } = useAllProvincesHistorical({
    enabled: isEnabled,
  });

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection(field === 'rain' ? 'desc' : 'asc');
    }
  };

  // Process data to get monthly values
  const processedData = useMemo(() => {
    return data.map((item) => {
      const historical = item.historical;
      if (!historical) return null;

      return {
        location: item.location,
        monthlySummary: historical.monthlySummary,
        totalRain: historical.monthlySummary.reduce((sum, m) => sum + m.totalPrecipitation, 0),
        totalStormDays: historical.monthlySummary.reduce((sum, m) => sum + m.stormDays, 0),
      };
    }).filter(Boolean);
  }, [data]);

  const filteredAndSortedData = useMemo(() => {
    let filtered = processedData;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item?.location.nameTh.toLowerCase().includes(query) ||
          item?.location.name.toLowerCase().includes(query)
      );
    }

    return [...filtered].sort((a, b) => {
      if (!a || !b) return 0;
      let comparison = 0;
      switch (sortField) {
        case 'name':
          comparison = a.location.nameTh.localeCompare(b.location.nameTh, 'th');
          break;
        case 'rain':
          comparison = a.totalRain - b.totalRain;
          break;
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [processedData, searchQuery, sortField, sortDirection]);

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="w-3 h-3 opacity-40" />;
    return sortDirection === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />;
  };

  // Month short names for header
  const monthShortNames = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

  if (!isEnabled) {
    return (
      <Card className="p-8 text-center">
        <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-full flex items-center justify-center">
          <History className="w-8 h-8 text-purple-600" />
        </div>
        <h3 className="font-semibold text-slate-800 mb-2">ย้อนหลัง 12 เดือน</h3>
        <p className="text-sm text-slate-500 mb-2">
          Heat Map แสดงอุณหภูมิ ฝน และพายุ รายเดือนของ 77 จังหวัด
        </p>
        <p className="text-xs text-amber-600 mb-4 flex items-center justify-center gap-1">
          <AlertTriangle className="w-3 h-3" />
          ใช้เวลาโหลดนานกว่าปกติ (ข้อมูล 12 เดือน × 77 จังหวัด)
        </p>
        <Button
          onClick={() => setIsEnabled(true)}
          className="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          โหลดข้อมูลย้อนหลัง
        </Button>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-gradient-to-r from-purple-50 to-indigo-50">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <History className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">ย้อนหลัง 12 เดือน</h3>
              <p className="text-xs text-slate-500">
                {isLoading ? `กำลังโหลด ${loadedCount}/${totalCount} จังหวัด (${progress}%)` : `${processedData.length} จังหวัด`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex bg-slate-100 rounded-lg p-0.5">
              <button
                onClick={() => setViewMode('temp')}
                className={`px-2 py-1 text-xs rounded-md transition-all ${viewMode === 'temp' ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}
              >
                🌡️ อุณหภูมิ
              </button>
              <button
                onClick={() => setViewMode('rain')}
                className={`px-2 py-1 text-xs rounded-md transition-all ${viewMode === 'rain' ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}
              >
                🌧️ ฝน
              </button>
              <button
                onClick={() => setViewMode('storm')}
                className={`px-2 py-1 text-xs rounded-md transition-all ${viewMode === 'storm' ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}
              >
                ⛈️ พายุ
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
                className="h-full bg-gradient-to-r from-purple-500 to-indigo-600 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {viewMode === 'temp' && (
            <>
              <span className="text-slate-500">อุณหภูมิเฉลี่ย:</span>
              <span className="px-2 py-0.5 rounded bg-teal-200">≤23°</span>
              <span className="px-2 py-0.5 rounded bg-green-200">23-26°</span>
              <span className="px-2 py-0.5 rounded bg-yellow-200">26-29°</span>
              <span className="px-2 py-0.5 rounded bg-amber-300">29-32°</span>
              <span className="px-2 py-0.5 rounded bg-orange-400 text-white">32-35°</span>
              <span className="px-2 py-0.5 rounded bg-red-500 text-white">≥35°</span>
            </>
          )}
          {viewMode === 'rain' && (
            <>
              <span className="text-slate-500">ปริมาณฝน (mm):</span>
              <span className="px-2 py-0.5 rounded bg-slate-50">0-50</span>
              <span className="px-2 py-0.5 rounded bg-blue-100">50-100</span>
              <span className="px-2 py-0.5 rounded bg-blue-300">100-200</span>
              <span className="px-2 py-0.5 rounded bg-blue-500 text-white">200-300</span>
              <span className="px-2 py-0.5 rounded bg-blue-700 text-white">≥300</span>
            </>
          )}
          {viewMode === 'storm' && (
            <>
              <span className="text-slate-500">วันพายุ:</span>
              <span className="px-2 py-0.5 rounded bg-slate-50">0</span>
              <span className="px-2 py-0.5 rounded bg-purple-100">1-2</span>
              <span className="px-2 py-0.5 rounded bg-purple-200">3-4</span>
              <span className="px-2 py-0.5 rounded bg-purple-400 text-white">5-7</span>
              <span className="px-2 py-0.5 rounded bg-purple-600 text-white">≥8</span>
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
              {monthShortNames.map((month, i) => (
                <th key={i} className="text-center p-2 min-w-[50px]">
                  <span className="text-xs font-semibold text-slate-600">{month}</span>
                </th>
              ))}
              <th className="text-center p-2 min-w-[60px] bg-slate-100">
                <button
                  onClick={() => handleSort('rain')}
                  className="flex items-center justify-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 mx-auto"
                >
                  รวม <SortIcon field="rain" />
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {isLoading && processedData.length === 0 ? (
              [...Array(10)].map((_, i) => (
                <tr key={i} className="border-b border-slate-100">
                  <td className="p-2"><Skeleton className="h-6 w-20" /></td>
                  {[...Array(12)].map((_, j) => (
                    <td key={j} className="p-1"><Skeleton className="h-8 w-full" /></td>
                  ))}
                  <td className="p-1"><Skeleton className="h-8 w-full" /></td>
                </tr>
              ))
            ) : filteredAndSortedData.length === 0 ? (
              <tr>
                <td colSpan={14} className="p-8 text-center text-slate-500">
                  ไม่พบจังหวัดที่ค้นหา
                </td>
              </tr>
            ) : (
              filteredAndSortedData.map((item) => {
                if (!item) return null;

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
                    {item.monthlySummary.map((month, index) => {
                      let heatColor = '';
                      let displayValue = '';
                      let icon = null;

                      if (viewMode === 'temp') {
                        const avgTemp = Math.round((month.avgTempMax + month.avgTempMin) / 2);
                        heatColor = getTempHeatColor(avgTemp);
                        displayValue = `${avgTemp}°`;
                      } else if (viewMode === 'rain') {
                        heatColor = getRainHeatColor(month.totalPrecipitation);
                        displayValue = month.totalPrecipitation > 0 ? `${Math.round(month.totalPrecipitation)}` : '-';
                        if (month.totalPrecipitation >= 100) {
                          icon = <CloudRain className="w-3 h-3 mx-auto mb-0.5" />;
                        }
                      } else {
                        heatColor = getStormHeatColor(month.stormDays);
                        displayValue = month.stormDays > 0 ? `${month.stormDays}` : '-';
                        if (month.stormDays >= 3) {
                          icon = <CloudLightning className="w-3 h-3 mx-auto mb-0.5" />;
                        }
                      }

                      return (
                        <td key={index} className="p-0.5">
                          <div className={`rounded p-1 text-center ${heatColor} transition-colors`}>
                            {icon}
                            <div className="text-xs font-medium">{displayValue}</div>
                          </div>
                        </td>
                      );
                    })}
                    <td className="p-1 bg-slate-50">
                      <div className="text-center">
                        {viewMode === 'temp' ? (
                          <div className="flex items-center justify-center gap-1">
                            <ThermometerSun className="w-3 h-3 text-orange-500" />
                            <span className="text-xs font-semibold text-slate-700">
                              {Math.round(item.monthlySummary.reduce((sum, m) => sum + (m.avgTempMax + m.avgTempMin) / 2, 0) / 12)}°
                            </span>
                          </div>
                        ) : viewMode === 'rain' ? (
                          <div className="flex items-center justify-center gap-1">
                            <CloudRain className="w-3 h-3 text-blue-500" />
                            <span className="text-xs font-semibold text-slate-700">
                              {Math.round(item.totalRain)}
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center gap-1">
                            <CloudLightning className="w-3 h-3 text-purple-500" />
                            <span className="text-xs font-semibold text-slate-700">
                              {item.totalStormDays}
                            </span>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Summary */}
      {processedData.length > 0 && (
        <div className="p-3 bg-slate-50 border-t border-slate-200">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-sm">
            <div className="bg-white rounded-lg p-2">
              <div className="text-lg font-bold text-blue-600">
                {Math.max(...processedData.map(d => d?.totalRain || 0)).toLocaleString()} mm
              </div>
              <div className="text-xs text-slate-500">ฝนมากที่สุด</div>
            </div>
            <div className="bg-white rounded-lg p-2">
              <div className="text-lg font-bold text-amber-600">
                {Math.min(...processedData.map(d => d?.totalRain || 9999)).toLocaleString()} mm
              </div>
              <div className="text-xs text-slate-500">ฝนน้อยที่สุด</div>
            </div>
            <div className="bg-white rounded-lg p-2">
              <div className="text-lg font-bold text-purple-600">
                {Math.max(...processedData.map(d => d?.totalStormDays || 0))}
              </div>
              <div className="text-xs text-slate-500">พายุมากสุด (วัน)</div>
            </div>
            <div className="bg-white rounded-lg p-2">
              <div className="text-lg font-bold text-slate-600">
                {Math.round(processedData.reduce((sum, d) => sum + (d?.totalRain || 0), 0) / processedData.length).toLocaleString()} mm
              </div>
              <div className="text-xs text-slate-500">ฝนเฉลี่ย</div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};
