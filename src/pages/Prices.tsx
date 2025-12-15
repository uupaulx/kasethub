import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BackToTop } from "@/components/BackToTop";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  TrendingUp,
  TrendingDown,
  RefreshCw,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ChevronRight as ArrowRight,
  Sparkles,
  Target,
  BarChart3,
  Calendar,
} from "lucide-react";
import { useState, useMemo } from "react";
import { usePrices, getHeatMapForYear, MONTH_NAMES } from "@/hooks/usePrices";
import { CropIcon } from "@/components/CropIcons";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";

// Icons8 CDN for specific crops
const ICONS8_BASE = "https://img.icons8.com/color/48";

// Category config with proper icons
const categoryConfigs: { id: string; name: string; icon: string }[] = [
  { id: "ทั้งหมด", name: "ทั้งหมด", icon: "🌱" },
  { id: "ข้าว", name: "ข้าว", icon: "🌾" },
  { id: "ข้าวโพด", name: "ข้าวโพด", icon: "🌽" },
  { id: "มันสำปะหลัง", name: "มันสำปะหลัง", icon: "🥔" },
  { id: "อ้อย", name: "อ้อย", icon: `${ICONS8_BASE}/sugarcane.png` },
  { id: "ผลไม้", name: "ผลไม้", icon: "🍎" },
  { id: "ยางพารา", name: "ยางพารา", icon: "🌳" },
  { id: "ปาล์ม", name: "ปาล์ม", icon: "🌴" },
  { id: "อื่นๆ", name: "อื่นๆ", icon: "🌿" },
];

// Helper to render category icon (emoji or image)
const CategoryIcon = ({ icon, className = "w-4 h-4" }: { icon: string; className?: string }) => {
  if (icon.startsWith("http")) {
    return <img src={icon} alt="" className={className} />;
  }
  return <span className="text-sm">{icon}</span>;
};

// Get icon for a category
const getCategoryIcon = (categoryName: string): string => {
  const config = categoryConfigs.find(c => c.id === categoryName);
  return config?.icon || "🌿";
};

const Prices = () => {
  const [selectedCategory, setSelectedCategory] = useState("ทั้งหมด");
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [chartViewMode, setChartViewMode] = useState<'monthly' | 'yearly'>('monthly');

  const { data: pricesData, isLoading, isError, error, refetch, isFetching } = usePrices();

  // Set default year when data loads
  useMemo(() => {
    if (pricesData?.availableYears && !selectedYear) {
      setSelectedYear(pricesData.availableYears[0]); // Latest year
    }
  }, [pricesData?.availableYears, selectedYear]);

  // Get heat map data for selected year
  const heatMapData = useMemo(() => {
    if (!pricesData?.rawData || !selectedYear) return [];
    return getHeatMapForYear(pricesData.rawData, selectedYear);
  }, [pricesData?.rawData, selectedYear]);

  // Filter by category
  const filteredHeatMap = useMemo(() => {
    if (selectedCategory === "ทั้งหมด") return heatMapData;
    return heatMapData.filter(row => row.category === selectedCategory);
  }, [heatMapData, selectedCategory]);

  // Calculate summary stats
  const summaryStats = useMemo(() => {
    let totalUp = 0;
    let totalDown = 0;
    let totalStable = 0;
    let maxIncrease = { crop: '', change: -Infinity, month: -1 };
    let maxDecrease = { crop: '', change: Infinity, month: -1 };

    for (const row of filteredHeatMap) {
      for (let i = 0; i < row.months.length; i++) {
        const cell = row.months[i];
        if (cell.change !== null) {
          if (cell.change > 0) totalUp++;
          else if (cell.change < 0) totalDown++;
          else totalStable++;

          if (cell.change > maxIncrease.change) {
            maxIncrease = { crop: row.crop, change: cell.change, month: i };
          }
          if (cell.change < maxDecrease.change) {
            maxDecrease = { crop: row.crop, change: cell.change, month: i };
          }
        }
      }
    }

    return { totalUp, totalDown, totalStable, maxIncrease, maxDecrease };
  }, [filteredHeatMap]);

  // Get color based on change percentage
  const getChangeColor = (change: number | null): string => {
    if (change === null) return 'bg-slate-100';
    if (change > 10) return 'bg-emerald-500 text-white';
    if (change > 5) return 'bg-emerald-400 text-white';
    if (change > 2) return 'bg-emerald-300 text-emerald-900';
    if (change > 0) return 'bg-emerald-200 text-emerald-900';
    if (change === 0) return 'bg-slate-200';
    if (change > -2) return 'bg-red-200 text-red-900';
    if (change > -5) return 'bg-red-300 text-red-900';
    if (change > -10) return 'bg-red-400 text-white';
    return 'bg-red-500 text-white';
  };

  const formatPrice = (price: number | null, unit: string): string => {
    if (price === null) return '-';
    if (unit === 'กก.') return price.toFixed(2);
    return price.toLocaleString();
  };

  const navigateYear = (direction: 'prev' | 'next') => {
    if (!pricesData?.availableYears || !selectedYear) return;
    const currentIndex = pricesData.availableYears.indexOf(selectedYear);
    if (direction === 'prev' && currentIndex < pricesData.availableYears.length - 1) {
      setSelectedYear(pricesData.availableYears[currentIndex + 1]);
    } else if (direction === 'next' && currentIndex > 0) {
      setSelectedYear(pricesData.availableYears[currentIndex - 1]);
    }
  };

  // Get unique categories from data
  const categories = pricesData?.categories || ['ทั้งหมด'];

  // Prepare data for line chart (monthly view)
  const chartData = useMemo(() => {
    return MONTH_NAMES.map((month, monthIndex) => {
      const dataPoint: Record<string, string | number | null> = { month };
      for (const row of filteredHeatMap) {
        dataPoint[row.crop] = row.months[monthIndex].price;
      }
      return dataPoint;
    });
  }, [filteredHeatMap]);

  // Prepare data for yearly chart (yearly view - shows all years)
  const yearlyChartData = useMemo(() => {
    if (!pricesData?.rawData || !pricesData?.availableYears) return [];

    // Get crops based on selected category
    const filteredCrops = selectedCategory === "ทั้งหมด"
      ? pricesData.rawData
      : pricesData.rawData.filter(d => d.category === selectedCategory);

    // For each year, get the average price for each crop
    return pricesData.availableYears.slice().reverse().map(year => {
      const dataPoint: Record<string, string | number | null> = { year: year.toString() };

      for (const cropData of filteredCrops) {
        // Find this year's data in yearlyData array
        const yearData = cropData.yearlyData?.find(yd => yd.year === year);

        if (yearData && yearData.monthly) {
          // Get all non-null prices for this year and calculate average
          const yearPrices = yearData.monthly.filter((p): p is number => p !== null);

          if (yearPrices.length > 0) {
            // Use average price for the year
            dataPoint[cropData.crop] = Math.round(yearPrices.reduce((a, b) => a + b, 0) / yearPrices.length);
          } else {
            dataPoint[cropData.crop] = null;
          }
        } else {
          dataPoint[cropData.crop] = null;
        }
      }
      return dataPoint;
    });
  }, [pricesData?.rawData, pricesData?.availableYears, selectedCategory]);

  // Get crops for yearly chart config
  const yearlyCrops = useMemo(() => {
    if (!pricesData?.rawData) return [];
    if (selectedCategory === "ทั้งหมด") {
      return [...new Set(pricesData.rawData.map(d => d.crop))];
    }
    return [...new Set(pricesData.rawData.filter(d => d.category === selectedCategory).map(d => d.crop))];
  }, [pricesData?.rawData, selectedCategory]);

  // Chart colors for each crop - vibrant colors
  const chartColors: Record<string, string> = {
    'ข้าวหอมมะลิ': '#22c55e',
    'ข้าวเปลือกเจ้า': '#16a34a',
    'ข้าวเหนียว': '#84cc16',
    'ข้าวโพดเลี้ยงสัตว์': '#eab308',
    'มันสำปะหลัง': '#f97316',
    'อ้อย': '#06b6d4',
    'ทุเรียน': '#8b5cf6',
    'ลำไย': '#ec4899',
    'ยางพารา': '#10b981',
    'ปาล์มน้ำมัน': '#ef4444',
  };

  const getChartColor = (crop: string, index: number) => {
    const defaultColors = [
      '#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6',
      '#ec4899', '#06b6d4', '#f97316', '#14b8a6', '#6366f1',
    ];
    return chartColors[crop] || defaultColors[index % defaultColors.length];
  };

  // Create chart config (monthly)
  const chartConfig = useMemo(() => {
    const config: Record<string, { label: string; color: string }> = {};
    filteredHeatMap.forEach((row, index) => {
      config[row.crop] = {
        label: row.crop,
        color: getChartColor(row.crop, index),
      };
    });
    return config;
  }, [filteredHeatMap]);

  // Create chart config (yearly)
  const yearlyChartConfig = useMemo(() => {
    const config: Record<string, { label: string; color: string }> = {};
    yearlyCrops.forEach((crop, index) => {
      config[crop] = {
        label: crop,
        color: getChartColor(crop, index),
      };
    });
    return config;
  }, [yearlyCrops]);

  // Custom Legend with Crop Icons - Mobile optimized
  const CustomLegend = ({ payload }: any) => {
    if (!payload) return null;
    return (
      <div className="flex flex-wrap justify-center gap-1.5 sm:gap-3 mt-3 sm:mt-4 px-2 sm:px-4">
        {payload.map((entry: any, index: number) => (
          <div
            key={index}
            className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 bg-white/80 rounded-full shadow-sm border border-slate-100"
          >
            <div
              className="w-2 h-2 sm:w-3 sm:h-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: entry.color }}
            />
            <CropIcon crop={entry.value} className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
            <span className="text-[10px] sm:text-xs font-medium text-slate-700 truncate max-w-[60px] sm:max-w-none">{entry.value}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-amber-50/30">
      <Header />

      <main className="pt-16">
        {/* Error State */}
        <div className="container px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {isError && (
          <Card className="p-8 mb-8 border-red-200 bg-red-50 animate-fade-in">
            <div className="flex items-center gap-4">
              <AlertCircle className="w-8 h-8 text-red-500" />
              <div>
                <h3 className="font-semibold text-red-700">ไม่สามารถโหลดข้อมูลราคาได้</h3>
                <p className="text-sm text-red-500">{error?.message || 'กรุณาลองใหม่อีกครั้ง'}</p>
              </div>
              <Button variant="outline" onClick={() => refetch()} className="ml-auto">
                ลองใหม่
              </Button>
            </div>
          </Card>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="space-y-6">
            <Card className="p-8 bg-gradient-to-br from-emerald-500 to-teal-600">
              <Skeleton className="h-16 w-48 bg-white/30" />
              <Skeleton className="h-8 w-64 mt-4 bg-white/20" />
            </Card>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <Card key={i} className="p-4">
                  <Skeleton className="h-4 w-20 mb-2" />
                  <Skeleton className="h-8 w-12" />
                </Card>
              ))}
            </div>
          </div>
        )}
        </div>

        {/* Main Content */}
        {!isLoading && !isError && selectedYear && (
          <>
            {/* Hero Section - Infographic Style */}
            <div className="container px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 p-4 sm:p-6 lg:p-10 mb-6 sm:mb-8 text-white">
              {/* Background Pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-32 sm:w-64 h-32 sm:h-64 bg-white rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2" />
                <div className="absolute bottom-0 left-0 w-48 sm:w-96 h-48 sm:h-96 bg-white rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2" />
              </div>

              <div className="relative z-10">
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-5 sm:mb-8">
                  <div className="text-center sm:text-left">
                    <div className="flex items-center justify-center sm:justify-start gap-2 text-white/80 text-xs sm:text-sm mb-1 sm:mb-2">
                      <BarChart3 className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span>Price Analytics</span>
                    </div>
                    <h1 className="text-xl sm:text-3xl lg:text-4xl font-bold">ราคาผลผลิตการเกษตร</h1>
                    <p className="text-white/80 text-xs sm:text-base mt-0.5 sm:mt-1">Heat Map & Trends Analysis</p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => refetch()}
                    disabled={isFetching}
                    className="bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur text-xs sm:text-sm mx-auto sm:mx-0"
                  >
                    <RefreshCw className={`w-3 h-3 sm:w-4 sm:h-4 mr-1.5 sm:mr-2 ${isFetching ? 'animate-spin' : ''}`} />
                    รีเฟรช
                  </Button>
                </div>

                {/* Year Navigator */}
                <div className="flex items-center justify-center gap-2 sm:gap-4 mb-5 sm:mb-8">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => navigateYear('prev')}
                    disabled={!pricesData?.availableYears || pricesData.availableYears.indexOf(selectedYear) === pricesData.availableYears.length - 1}
                    className="text-white hover:bg-white/20 w-8 h-8 sm:w-10 sm:h-10"
                  >
                    <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                  </Button>
                  <div className="flex items-center gap-2 sm:gap-3 bg-white/20 backdrop-blur rounded-xl sm:rounded-2xl px-4 sm:px-6 py-2 sm:py-3">
                    <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
                    <select
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(Number(e.target.value))}
                      className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-transparent border-none cursor-pointer focus:outline-none text-white"
                    >
                      {pricesData?.availableYears.map((year) => (
                        <option key={year} value={year} className="text-slate-900">
                          {year}
                        </option>
                      ))}
                    </select>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => navigateYear('next')}
                    disabled={!pricesData?.availableYears || pricesData.availableYears.indexOf(selectedYear) === 0}
                    className="text-white hover:bg-white/20 w-8 h-8 sm:w-10 sm:h-10"
                  >
                    <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                  </Button>
                </div>

                {/* Big Stats Row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4">
                  <div className="bg-white/10 backdrop-blur rounded-xl sm:rounded-2xl p-3 sm:p-4 text-center">
                    <div className="text-2xl sm:text-4xl lg:text-5xl font-bold">{filteredHeatMap.length}</div>
                    <div className="text-white/80 text-[10px] sm:text-sm mt-0.5 sm:mt-1">ชนิดพืช</div>
                  </div>
                  <div className="bg-white/10 backdrop-blur rounded-xl sm:rounded-2xl p-3 sm:p-4 text-center">
                    <div className="text-2xl sm:text-4xl lg:text-5xl font-bold text-emerald-200">{summaryStats.totalUp}</div>
                    <div className="text-white/80 text-[10px] sm:text-sm mt-0.5 sm:mt-1 flex items-center justify-center gap-1">
                      <TrendingUp className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> ขึ้นราคา
                    </div>
                  </div>
                  <div className="bg-white/10 backdrop-blur rounded-xl sm:rounded-2xl p-3 sm:p-4 text-center">
                    <div className="text-2xl sm:text-4xl lg:text-5xl font-bold text-red-200">{summaryStats.totalDown}</div>
                    <div className="text-white/80 text-[10px] sm:text-sm mt-0.5 sm:mt-1 flex items-center justify-center gap-1">
                      <TrendingDown className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> ลดราคา
                    </div>
                  </div>
                  <div className="bg-white/10 backdrop-blur rounded-xl sm:rounded-2xl p-3 sm:p-4 text-center">
                    <div className="text-2xl sm:text-4xl lg:text-5xl font-bold">{summaryStats.totalStable}</div>
                    <div className="text-white/80 text-[10px] sm:text-sm mt-0.5 sm:mt-1">คงที่</div>
                  </div>
                </div>
              </div>
            </div>
            </div>

            {/* Category Filter - Compact Sticky with Icons & Year Selector */}
            <div className="sticky-filter bg-white/95 backdrop-blur-sm border-b border-slate-200/50 shadow-sm">
              <div className="container px-4 sm:px-6 lg:px-8 py-2">
                <div className="flex items-center gap-3">
                  {/* Year Selector */}
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <select
                      value={selectedYear || ''}
                      onChange={(e) => setSelectedYear(Number(e.target.value))}
                      className="text-xs font-semibold bg-emerald-50 border border-emerald-200 rounded-lg px-2 py-1.5 text-emerald-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-400"
                    >
                      {pricesData?.availableYears.map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="h-4 w-px bg-slate-200 flex-shrink-0" />

                  {/* Category Filter with Icons */}
                  <div className="flex items-center gap-1.5 text-slate-500 flex-shrink-0">
                    <Target className="w-3.5 h-3.5" />
                    <span className="text-xs font-medium hidden sm:inline">ประเภท:</span>
                  </div>
                  <div className="flex gap-1.5 overflow-x-auto scrollbar-hide flex-1">
                    {categories.map(category => {
                      const icon = getCategoryIcon(category);

                      return (
                        <button
                          key={category}
                          onClick={() => setSelectedCategory(category)}
                          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap flex-shrink-0 ${
                            selectedCategory === category
                              ? 'bg-emerald-500 text-white shadow-md'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          <CategoryIcon icon={icon} className="w-4 h-4" />
                          {category}
                          {category !== "ทั้งหมด" && (
                            <span className={`ml-0.5 text-[10px] ${
                              selectedCategory === category ? 'text-white/70' : 'text-slate-400'
                            }`}>
                              ({heatMapData.filter(r => r.category === category).length})
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Content after filter */}
            <div className="container px-4 sm:px-6 lg:px-8 py-4">
            {/* Top Gainers & Losers - Spotlight Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-8">
              {/* Top Gainer */}
              <Card className="p-4 sm:p-6 bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200/50 overflow-hidden relative">
                <div className="absolute top-0 right-0 w-24 sm:w-32 h-24 sm:h-32 bg-emerald-500/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2" />
                <div className="relative z-10">
                  <div className="flex items-center gap-2 text-emerald-600 mb-2 sm:mb-3">
                    <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
                      <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                    </div>
                    <span className="font-semibold text-sm sm:text-base">ราคาขึ้นสูงสุด</span>
                  </div>
                  {summaryStats.maxIncrease.crop ? (
                    <div className="flex items-center gap-3 sm:gap-4">
                      <CropIcon crop={summaryStats.maxIncrease.crop} className="w-12 h-12 sm:w-16 sm:h-16 flex-shrink-0" />
                      <div className="min-w-0">
                        <div className="text-base sm:text-xl font-bold text-slate-800 truncate">{summaryStats.maxIncrease.crop}</div>
                        <div className="text-2xl sm:text-3xl font-bold text-emerald-600">
                          +{summaryStats.maxIncrease.change.toFixed(1)}%
                        </div>
                        <div className="text-xs sm:text-sm text-slate-500">
                          เดือน{MONTH_NAMES[summaryStats.maxIncrease.month]}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-slate-400 text-sm">ไม่มีข้อมูล</div>
                  )}
                </div>
              </Card>

              {/* Top Loser */}
              <Card className="p-4 sm:p-6 bg-gradient-to-br from-red-50 to-orange-50 border-red-200/50 overflow-hidden relative">
                <div className="absolute top-0 right-0 w-24 sm:w-32 h-24 sm:h-32 bg-red-500/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2" />
                <div className="relative z-10">
                  <div className="flex items-center gap-2 text-red-600 mb-2 sm:mb-3">
                    <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0">
                      <TrendingDown className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                    </div>
                    <span className="font-semibold text-sm sm:text-base">ราคาลดมากสุด</span>
                  </div>
                  {summaryStats.maxDecrease.crop ? (
                    <div className="flex items-center gap-3 sm:gap-4">
                      <CropIcon crop={summaryStats.maxDecrease.crop} className="w-12 h-12 sm:w-16 sm:h-16 flex-shrink-0" />
                      <div className="min-w-0">
                        <div className="text-base sm:text-xl font-bold text-slate-800 truncate">{summaryStats.maxDecrease.crop}</div>
                        <div className="text-2xl sm:text-3xl font-bold text-red-600">
                          {summaryStats.maxDecrease.change.toFixed(1)}%
                        </div>
                        <div className="text-xs sm:text-sm text-slate-500">
                          เดือน{MONTH_NAMES[summaryStats.maxDecrease.month]}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-slate-400 text-sm">ไม่มีข้อมูล</div>
                  )}
                </div>
              </Card>
            </div>

            {/* Color Legend Guide */}
            <Card className="p-3 sm:p-4 mb-4 sm:mb-6 bg-white/60 backdrop-blur border-0 shadow-sm rounded-xl sm:rounded-2xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-center gap-2 sm:gap-3">
                <span className="text-xs sm:text-sm font-medium text-slate-500 text-center">สีตาม % เปลี่ยนแปลง:</span>
                <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                  <div className="flex items-center gap-0.5 sm:gap-1">
                    <div className="w-4 h-4 sm:w-5 sm:h-5 rounded bg-emerald-500" />
                    <span className="text-[10px] sm:text-xs text-slate-600">&gt;10%</span>
                  </div>
                  <div className="flex items-center gap-0.5 sm:gap-1">
                    <div className="w-4 h-4 sm:w-5 sm:h-5 rounded bg-emerald-300" />
                    <span className="text-[10px] sm:text-xs text-slate-600">2-5%</span>
                  </div>
                  <div className="flex items-center gap-0.5 sm:gap-1">
                    <div className="w-4 h-4 sm:w-5 sm:h-5 rounded bg-emerald-200" />
                    <span className="text-[10px] sm:text-xs text-slate-600">0-2%</span>
                  </div>
                  <div className="flex items-center gap-0.5 sm:gap-1">
                    <div className="w-4 h-4 sm:w-5 sm:h-5 rounded bg-slate-200" />
                    <span className="text-[10px] sm:text-xs text-slate-600">0%</span>
                  </div>
                  <div className="flex items-center gap-0.5 sm:gap-1">
                    <div className="w-4 h-4 sm:w-5 sm:h-5 rounded bg-red-200" />
                    <span className="text-[10px] sm:text-xs text-slate-600">-2%</span>
                  </div>
                  <div className="flex items-center gap-0.5 sm:gap-1">
                    <div className="w-4 h-4 sm:w-5 sm:h-5 rounded bg-red-400" />
                    <span className="text-[10px] sm:text-xs text-slate-600">-5%</span>
                  </div>
                  <div className="flex items-center gap-0.5 sm:gap-1">
                    <div className="w-4 h-4 sm:w-5 sm:h-5 rounded bg-red-500" />
                    <span className="text-[10px] sm:text-xs text-slate-600">&lt;-10%</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Heat Map - Mobile Card View */}
            <div className="sm:hidden space-y-3 mb-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                  <BarChart3 className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-800">Heat Map ราคา</h2>
                  <p className="text-xs text-slate-500">{filteredHeatMap.length} รายการ</p>
                </div>
              </div>

              {filteredHeatMap.map((row, rowIndex) => {
                const latestMonth = row.months.findLast(m => m.price !== null);
                const firstMonth = row.months.find(m => m.price !== null);
                const yearlyChange = latestMonth && firstMonth && firstMonth.price
                  ? ((latestMonth.price! - firstMonth.price) / firstMonth.price * 100)
                  : null;

                return (
                  <Card key={rowIndex} className="p-4 bg-white/90 backdrop-blur border-0 shadow-sm rounded-xl">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="flex-shrink-0 p-1 bg-white rounded-lg shadow-sm">
                        <CropIcon crop={row.crop} className="w-10 h-10" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-slate-800 truncate">{row.crop}</div>
                        <Badge variant="outline" className="text-[10px] mt-0.5 bg-slate-50">{row.category}</Badge>
                      </div>
                      {yearlyChange !== null && (
                        <div className={`text-right ${yearlyChange > 0 ? 'text-emerald-600' : yearlyChange < 0 ? 'text-red-600' : 'text-slate-500'}`}>
                          <div className="flex items-center gap-1">
                            {yearlyChange > 0 ? <TrendingUp className="w-3 h-3" /> : yearlyChange < 0 ? <TrendingDown className="w-3 h-3" /> : null}
                            <span className="text-sm font-bold">{yearlyChange > 0 ? '+' : ''}{yearlyChange.toFixed(1)}%</span>
                          </div>
                          <div className="text-[10px] text-slate-400">ทั้งปี</div>
                        </div>
                      )}
                    </div>

                    {/* Mini Monthly Chart */}
                    <div className="flex gap-0.5 h-8">
                      {row.months.map((cell, monthIndex) => (
                        <div
                          key={monthIndex}
                          className={`flex-1 rounded-sm ${getChangeColor(cell.change)} flex items-center justify-center`}
                          title={`${MONTH_NAMES[monthIndex]}: ${cell.price ? formatPrice(cell.price, row.unit) : '-'}`}
                        >
                          {cell.change !== null && Math.abs(cell.change) > 5 && (
                            <span className="text-[8px] font-medium">
                              {cell.change > 0 ? '+' : ''}{cell.change.toFixed(0)}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between mt-1 text-[9px] text-slate-400">
                      <span>ม.ค.</span>
                      <span>ธ.ค.</span>
                    </div>

                    {/* Latest Price */}
                    {latestMonth && latestMonth.price && (
                      <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between items-center">
                        <span className="text-xs text-slate-500">ราคาล่าสุด</span>
                        <span className="text-sm font-bold text-slate-800">
                          {formatPrice(latestMonth.price, row.unit)} บาท/{row.unit}
                        </span>
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>

            {/* Heat Map Table - Desktop Only */}
            <Card className="overflow-hidden bg-white/80 backdrop-blur border-0 shadow-lg rounded-2xl hidden sm:block">
              <div className="p-4 sm:p-6 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center flex-shrink-0">
                    <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base sm:text-xl font-bold text-slate-800">Heat Map ราคาผลผลิต</h2>
                    <p className="text-xs sm:text-sm text-slate-500">
                      {filteredHeatMap.length} รายการ | ปี {selectedYear}
                    </p>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <TooltipProvider>
                  <table className="w-full min-w-[900px]">
                    <thead className="bg-slate-50/80 sticky top-0">
                      <tr>
                        <th className="text-left p-4 font-semibold text-slate-600 border-r border-slate-100 min-w-[220px]">
                          ผลผลิต
                        </th>
                        <th className="text-center p-3 font-semibold text-slate-600 border-r border-slate-100 w-16">
                          หน่วย
                        </th>
                        {MONTH_NAMES.map((month, i) => (
                          <th key={i} className="text-center p-3 font-semibold text-slate-600 w-16">
                            {month}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredHeatMap.map((row, rowIndex) => (
                        <tr key={rowIndex} className="border-t border-slate-100 hover:bg-slate-50/50 transition-colors">
                          <td className="p-4 border-r border-slate-100">
                            <div className="flex items-center gap-3">
                              <div className="flex-shrink-0 p-1 bg-white rounded-xl shadow-sm">
                                <CropIcon crop={row.crop} className="w-10 h-10" />
                              </div>
                              <div>
                                <div className="font-semibold text-slate-800">{row.crop}</div>
                                <Badge variant="outline" className="text-xs mt-1 bg-slate-50">{row.category}</Badge>
                              </div>
                            </div>
                          </td>
                          <td className="p-3 text-center text-sm text-slate-500 border-r border-slate-100">
                            {row.unit}
                          </td>
                          {row.months.map((cell, monthIndex) => (
                            <td key={monthIndex} className="p-1.5">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <div
                                    className={`
                                      w-full min-h-[56px] rounded-lg flex flex-col items-center justify-center text-xs cursor-pointer
                                      transition-all hover:ring-2 hover:ring-offset-1 hover:ring-emerald-400/50 px-1 py-1.5
                                      ${getChangeColor(cell.change)}
                                    `}
                                  >
                                    {cell.price !== null ? (
                                      <>
                                        <span className="font-bold text-[11px] leading-tight">
                                          {formatPrice(cell.price, row.unit)}
                                        </span>
                                        {cell.change !== null && (
                                          <span className="text-[10px] opacity-90 leading-tight mt-0.5">
                                            {cell.change > 0 ? '+' : ''}{cell.change.toFixed(1)}%
                                          </span>
                                        )}
                                      </>
                                    ) : (
                                      <span className="text-slate-300">-</span>
                                    )}
                                  </div>
                                </TooltipTrigger>
                                <TooltipContent side="top" className="max-w-xs bg-slate-900 text-white border-0">
                                  <div className="space-y-1">
                                    <div className="font-semibold flex items-center gap-2">
                                      <CropIcon crop={row.crop} className="w-5 h-5" />
                                      {row.crop}
                                    </div>
                                    <div className="text-sm text-slate-300">{MONTH_NAMES[monthIndex]} {selectedYear}</div>
                                    <div className="border-t border-slate-700 pt-1 mt-1">
                                      <div className="flex justify-between gap-4">
                                        <span className="text-slate-400">ราคา:</span>
                                        <span className="font-medium">
                                          {cell.price !== null
                                            ? `${formatPrice(cell.price, row.unit)} บาท/${row.unit}`
                                            : 'ไม่มีข้อมูล'}
                                        </span>
                                      </div>
                                      {cell.previousPrice !== null && (
                                        <div className="flex justify-between gap-4 text-xs">
                                          <span className="text-slate-400">เดือนก่อน:</span>
                                          <span>{formatPrice(cell.previousPrice, row.unit)} บาท/{row.unit}</span>
                                        </div>
                                      )}
                                      {cell.change !== null && (
                                        <div className="flex justify-between gap-4 text-xs">
                                          <span className="text-slate-400">เปลี่ยนแปลง:</span>
                                          <span className={cell.change > 0 ? 'text-emerald-400' : cell.change < 0 ? 'text-red-400' : ''}>
                                            {cell.change > 0 ? '+' : ''}{cell.change.toFixed(2)}%
                                          </span>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </TooltipContent>
                              </Tooltip>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </TooltipProvider>
              </div>

              {filteredHeatMap.length === 0 && (
                <div className="p-16 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center">
                    <BarChart3 className="w-8 h-8 text-slate-400" />
                  </div>
                  <p className="text-slate-500">ไม่พบข้อมูลผลผลิตในประเภทที่เลือก</p>
                </div>
              )}
            </Card>

            {/* Price Trend Line Chart with Crop Icons */}
            <Card className="p-4 sm:p-6 lg:p-8 bg-white/80 backdrop-blur border-0 shadow-lg rounded-2xl mb-6 sm:mb-8 mt-6 sm:mt-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base sm:text-xl font-bold text-slate-800">กราฟแนวโน้มราคา</h2>
                    <p className="text-xs sm:text-sm text-slate-500 truncate">
                      {chartViewMode === 'monthly'
                        ? `รายเดือน ปี ${selectedYear}`
                        : `เปรียบเทียบรายปี (ราคาเฉลี่ย)`}
                    </p>
                  </div>
                </div>

                {/* View Mode Toggle */}
                <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1">
                  <button
                    onClick={() => setChartViewMode('monthly')}
                    className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                      chartViewMode === 'monthly'
                        ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md'
                        : 'text-slate-600 hover:bg-white hover:shadow-sm'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    รายเดือน
                  </button>
                  <button
                    onClick={() => setChartViewMode('yearly')}
                    className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                      chartViewMode === 'yearly'
                        ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md'
                        : 'text-slate-600 hover:bg-white hover:shadow-sm'
                    }`}
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                    รายปี
                  </button>
                </div>
              </div>

              <div className="h-[280px] sm:h-[350px] lg:h-[450px] w-full -mx-2 sm:mx-0">
                {chartViewMode === 'monthly' ? (
                  /* Monthly Chart */
                  <ChartContainer config={chartConfig} className="h-full w-full">
                    <LineChart
                      data={chartData}
                      margin={{
                        top: 10,
                        right: 10,
                        left: -10,
                        bottom: 10
                      }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis
                        dataKey="month"
                        tick={{ fontSize: 10, fill: '#64748b' }}
                        tickLine={false}
                        axisLine={{ stroke: '#e2e8f0' }}
                        interval={0}
                        angle={-45}
                        textAnchor="end"
                        height={50}
                      />
                      <YAxis
                        tick={{ fontSize: 10, fill: '#64748b' }}
                        tickLine={false}
                        axisLine={{ stroke: '#e2e8f0' }}
                        tickFormatter={(value) => {
                          if (value >= 1000) return `${(value/1000).toFixed(0)}k`;
                          return value.toLocaleString();
                        }}
                        width={45}
                      />
                      <ChartTooltip
                        content={
                          <ChartTooltipContent
                            labelFormatter={(value) => `เดือน ${value}`}
                            formatter={(value, name) => [
                              `${Number(value).toLocaleString()} บาท`,
                              name
                            ]}
                          />
                        }
                      />
                      <Legend content={<CustomLegend />} />
                      {filteredHeatMap.map((row, index) => (
                        <Line
                          key={row.crop}
                          type="monotone"
                          dataKey={row.crop}
                          stroke={getChartColor(row.crop, index)}
                          strokeWidth={2}
                          dot={{ r: 2, fill: getChartColor(row.crop, index), strokeWidth: 1, stroke: '#fff' }}
                          activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }}
                          connectNulls
                        />
                      ))}
                    </LineChart>
                  </ChartContainer>
                ) : (
                  /* Yearly Chart */
                  <ChartContainer config={yearlyChartConfig} className="h-full w-full">
                    <LineChart
                      data={yearlyChartData}
                      margin={{
                        top: 10,
                        right: 10,
                        left: -10,
                        bottom: 10
                      }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis
                        dataKey="year"
                        tick={{ fontSize: 11, fill: '#64748b', fontWeight: 500 }}
                        tickLine={false}
                        axisLine={{ stroke: '#e2e8f0' }}
                      />
                      <YAxis
                        tick={{ fontSize: 10, fill: '#64748b' }}
                        tickLine={false}
                        axisLine={{ stroke: '#e2e8f0' }}
                        tickFormatter={(value) => {
                          if (value >= 1000) return `${(value/1000).toFixed(0)}k`;
                          return value.toLocaleString();
                        }}
                        width={45}
                      />
                      <ChartTooltip
                        content={
                          <ChartTooltipContent
                            labelFormatter={(value) => `ปี ${value}`}
                            formatter={(value, name) => [
                              `${Number(value).toLocaleString()} บาท (เฉลี่ย)`,
                              name
                            ]}
                          />
                        }
                      />
                      <Legend content={<CustomLegend />} />
                      {yearlyCrops.map((crop, index) => (
                        <Line
                          key={crop}
                          type="monotone"
                          dataKey={crop}
                          stroke={getChartColor(crop, index)}
                          strokeWidth={2.5}
                          dot={{ r: 4, fill: getChartColor(crop, index), strokeWidth: 2, stroke: '#fff' }}
                          activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff' }}
                          connectNulls
                        />
                      ))}
                    </LineChart>
                  </ChartContainer>
                )}
              </div>
            </Card>

            {/* Data Source Info */}
            <div className="mt-8 text-center">
              <p className="text-sm text-slate-400">
                ข้อมูลราคาผลผลิตทางการเกษตร | ปี {pricesData?.availableYears?.[pricesData.availableYears.length - 1]} - {pricesData?.availableYears?.[0]} |
                แหล่งข้อมูล: กรมการค้าภายใน กระทรวงพาณิชย์
              </p>
            </div>
            </div>
          </>
        )}
      </main>

      <Footer />
      <BackToTop />
    </div>
  );
};

export default Prices;
