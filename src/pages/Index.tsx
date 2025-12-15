import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BackToTop } from "@/components/BackToTop";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "react-router-dom";
import {
  Leaf, ArrowRight, Cloud, Sun, CloudRain, CloudSun, CloudLightning,
  TrendingUp, TrendingDown, Package, MapPin, Droplets, Wind, Sprout,
  Bug, Shield, Beaker, ChevronRight, Sparkles, BarChart3, Map as MapIcon
} from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import { useWeather } from "@/hooks/useWeather";
import { usePrices, getPricesForMonth } from "@/hooks/usePrices";
import { useProducts } from "@/hooks/useProducts";
import { findNearestProvince } from "@/services/weatherApi";
import heroImage from "@/assets/hero-agriculture.jpg";

// Planting data constants
const PLANTING_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRcro3zkykwJT171b9RwV1IZ6fMAeoN17UYoLBX9It5fvh4p6r5YgoQAHrwrbzj13CakPPhk-p1nQSo/pub?gid=219846984&single=true&output=csv";

interface PlantingRecord {
  province: string;
  crop: string;
  area: number;
}

interface CropSummary {
  name: string;
  area: number;
  icon: string;
  color: string;
}

const cropIcons: Record<string, { icon: string; color: string }> = {
  "ข้าว": { icon: "🌾", color: "text-amber-600" },
  "ยางพารา": { icon: "🌳", color: "text-emerald-600" },
  "ปาล์มน้ำมัน": { icon: "🌴", color: "text-lime-600" },
  "ทุเรียน": { icon: "🥝", color: "text-yellow-600" },
  "มันสำปะหลัง": { icon: "🥔", color: "text-amber-700" },
  "อ้อย": { icon: "🎋", color: "text-green-600" },
  "ข้าวโพด": { icon: "🌽", color: "text-yellow-600" },
  "ลำไย": { icon: "🫐", color: "text-purple-600" },
  "มะม่วง": { icon: "🥭", color: "text-orange-600" },
  "มะพร้าว": { icon: "🥥", color: "text-orange-500" },
};

// Get weather icon based on code
const getWeatherIcon = (code: number, className: string = "w-8 h-8") => {
  if (code === 0 || code === 1) return <Sun className={`${className} text-amber-500`} />;
  if (code === 2) return <CloudSun className={`${className} text-sky-400`} />;
  if (code === 3) return <Cloud className={`${className} text-slate-400`} />;
  if (code >= 51 && code <= 82) return <CloudRain className={`${className} text-blue-500`} />;
  if (code >= 95) return <CloudLightning className={`${className} text-purple-500`} />;
  return <Cloud className={`${className} text-sky-400`} />;
};

const Index = () => {
  const [plantingData, setPlantingData] = useState<CropSummary[]>([]);
  const [totalArea, setTotalArea] = useState(0);
  const [isLoadingPlanting, setIsLoadingPlanting] = useState(true);
  const [location, setLocation] = useState("กรุงเทพมหานคร");
  const [isDetectingLocation, setIsDetectingLocation] = useState(true);

  // Auto-detect user's location on mount
  useEffect(() => {
    if (!navigator.geolocation) {
      setIsDetectingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const nearestProvince = findNearestProvince(latitude, longitude);
        setLocation(nearestProvince.nameTh);
        setIsDetectingLocation(false);
      },
      () => {
        // On error, keep default Bangkok
        setIsDetectingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // Cache for 5 minutes
      }
    );
  }, []);

  // Fetch weather for detected location
  const { data: weatherData, isLoading: isLoadingWeather } = useWeather(location);

  // Fetch prices
  const { data: pricesData, isLoading: isLoadingPrices } = usePrices();

  // Fetch products
  const { data: productsData, isLoading: isLoadingProducts } = useProducts();

  // Fetch planting data
  useEffect(() => {
    const fetchPlantingData = async () => {
      try {
        const response = await fetch(PLANTING_CSV_URL);
        const csvText = await response.text();
        const lines = csvText.trim().split("\n");
        const records: PlantingRecord[] = [];

        for (let i = 1; i < lines.length; i++) {
          const line = lines[i];
          const values: string[] = [];
          let current = "";
          let inQuotes = false;
          for (const char of line) {
            if (char === '"') inQuotes = !inQuotes;
            else if (char === ',' && !inQuotes) { values.push(current.trim()); current = ""; }
            else current += char;
          }
          values.push(current.trim());
          if (values.length >= 4) {
            const area = parseFloat(values[3]?.replace(/,/g, "") || "0");
            if (!isNaN(area) && area > 0) {
              records.push({ province: values[0] || "", crop: values[2] || "", area });
            }
          }
        }

        // Aggregate by crop
        const cropMap = new Map<string, number>();
        records.forEach(r => {
          // Normalize crop name
          let cropName = r.crop;
          if (cropName.includes("ข้าวนาปี") || cropName.includes("ข้าวนาปรัง")) cropName = "ข้าว";

          const current = cropMap.get(cropName) || 0;
          cropMap.set(cropName, current + r.area);
        });

        // Convert to array and sort
        const summaries: CropSummary[] = [];
        let total = 0;
        cropMap.forEach((area, name) => {
          total += area;
          const iconConfig = cropIcons[name] || { icon: "🌱", color: "text-slate-600" };
          summaries.push({ name, area, ...iconConfig });
        });
        summaries.sort((a, b) => b.area - a.area);

        setPlantingData(summaries.slice(0, 5)); // Top 5 crops
        setTotalArea(total);
        setIsLoadingPlanting(false);
      } catch (error) {
        console.error("Error fetching planting data:", error);
        setIsLoadingPlanting(false);
      }
    };

    fetchPlantingData();
  }, []);

  // Calculate price insights
  const priceInsights = useMemo(() => {
    if (!pricesData?.rawData || !pricesData.latestMonth) return null;

    const { year, monthIndex } = pricesData.latestMonth;
    const prices = getPricesForMonth(pricesData.rawData, year, monthIndex);

    if (prices.length === 0) return null;

    // Sort by change percentage (field is 'change' not 'changePercent')
    const sorted = [...prices].sort((a, b) => b.change - a.change);
    const topGainer = sorted[0];
    const topLoser = sorted[sorted.length - 1];
    const avgPrice = prices.reduce((sum, p) => sum + p.price, 0) / prices.length;

    return { topGainer, topLoser, avgPrice, totalCrops: prices.length };
  }, [pricesData]);

  // Product category stats
  const productStats = useMemo(() => {
    if (!productsData?.products) return null;

    const categoryCount: Record<string, number> = {};
    productsData.products.forEach(p => {
      categoryCount[p.category] = (categoryCount[p.category] || 0) + 1;
    });

    return {
      total: productsData.products.length,
      categories: Object.entries(categoryCount).map(([name, count]) => ({ name, count }))
    };
  }, [productsData]);

  const formatArea = (area: number) => {
    if (area >= 1000000) return `${(area / 1000000).toFixed(1)}M`;
    if (area >= 1000) return `${(area / 1000).toFixed(0)}K`;
    return area.toLocaleString();
  };

  return (
    <div className="min-h-screen bg-slate-50 overflow-x-hidden">
      <Header />

      <main className="pt-16 overflow-x-hidden">
        {/* Hero Section */}
        <section className="relative min-h-[50vh] sm:min-h-[60vh] lg:min-h-[70vh] overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img
              src={heroImage}
              alt="Modern Thai agriculture"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900/95 via-slate-900/85 to-slate-900/70 sm:to-slate-900/50" />
          </div>

          <div className="relative z-10 min-h-[50vh] sm:min-h-[60vh] lg:min-h-[70vh] flex items-center">
            <div className="container py-8 sm:py-12 lg:py-16">
            <div className="grid lg:grid-cols-2 gap-6 lg:gap-12 items-center overflow-hidden">
              {/* Left: Title */}
              <div className="text-center lg:text-left min-w-0">
                <div className="inline-flex items-center gap-2 mb-3 sm:mb-4 px-3 py-1.5 bg-white/10 backdrop-blur-sm rounded-full border border-white/20">
                  <Leaf className="w-3 h-3 sm:w-4 sm:h-4 text-emerald-400" />
                  <span className="text-xs sm:text-sm font-medium text-white/90">แพลตฟอร์มเกษตรครบวงจร</span>
                </div>

                <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-3 sm:mb-4 leading-tight text-white">
                  รอบรู้ด้านเกษตร
                  <br />
                  <span className="text-emerald-400">อยู่ในมือคุณ</span>
                </h1>

                <p className="text-sm sm:text-base lg:text-lg text-white/70 mb-5 sm:mb-6 max-w-xl mx-auto lg:mx-0">
                  ติดตามสภาพอากาศ ราคาผลผลิต พื้นที่เพาะปลูก และข้อมูลเกษตรสำคัญ ได้ทุกที่ทุกเวลา
                </p>

                <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                  <Link to="/weather" className="w-full sm:w-auto">
                    <Button size="lg" className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white">
                      เริ่มใช้งาน
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </Link>
                  <Link to="/ai-chat" className="w-full sm:w-auto">
                    <Button size="lg" className="w-full sm:w-auto bg-white/20 backdrop-blur-sm border border-white/30 text-white hover:bg-white/30">
                      <Sparkles className="mr-2 w-4 h-4 text-amber-400" />
                      AI ผู้ช่วยเกษตร
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Right: Live Weather Card - Compact on mobile, full on desktop */}
              <div className="mt-4 lg:mt-0 min-w-0 w-full">
                <Card className="p-4 sm:p-6 bg-white/10 backdrop-blur-md border-white/20 text-white">
                  <div className="flex items-center justify-between mb-3 sm:mb-4">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3 h-3 sm:w-4 sm:h-4 text-emerald-400" />
                      <span className="text-xs sm:text-sm">
                        {isDetectingLocation ? "กำลังระบุตำแหน่ง..." : location}
                      </span>
                    </div>
                    <span className="text-[10px] sm:text-xs text-white/60">Live</span>
                  </div>

                  {isLoadingWeather || isDetectingLocation ? (
                    <div className="space-y-2 sm:space-y-3">
                      <Skeleton className="h-12 sm:h-16 w-24 sm:w-32 bg-white/20" />
                      <Skeleton className="h-3 sm:h-4 w-20 sm:w-24 bg-white/20" />
                    </div>
                  ) : weatherData ? (
                    <>
                      <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
                        {getWeatherIcon(weatherData.current.weatherCode, "w-10 h-10 sm:w-16 sm:h-16")}
                        <div>
                          <div className="text-3xl sm:text-5xl font-bold">
                            {weatherData.current.temperature}°
                          </div>
                          <div className="text-white/70 text-xs sm:text-sm">มีเมฆบางส่วน</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-3 sm:pt-4 border-t border-white/20">
                        <div className="text-center">
                          <Droplets className="w-4 h-4 sm:w-5 sm:h-5 mx-auto mb-0.5 sm:mb-1 text-blue-400" />
                          <div className="text-sm sm:text-lg font-semibold">{weatherData.current.humidity}%</div>
                          <div className="text-[10px] sm:text-xs text-white/60">ความชื้น</div>
                        </div>
                        <div className="text-center">
                          <Wind className="w-4 h-4 sm:w-5 sm:h-5 mx-auto mb-0.5 sm:mb-1 text-cyan-400" />
                          <div className="text-sm sm:text-lg font-semibold">{weatherData.current.windSpeed}</div>
                          <div className="text-[10px] sm:text-xs text-white/60">km/h</div>
                        </div>
                        <div className="text-center">
                          <CloudRain className="w-4 h-4 sm:w-5 sm:h-5 mx-auto mb-0.5 sm:mb-1 text-indigo-400" />
                          <div className="text-sm sm:text-lg font-semibold">
                            {weatherData.forecast[0]?.precipitationProbability || 0}%
                          </div>
                          <div className="text-[10px] sm:text-xs text-white/60">โอกาสฝน</div>
                        </div>
                      </div>
                    </>
                  ) : null}

                  <Link to="/weather" className="block mt-3 sm:mt-4">
                    <Button variant="ghost" size="sm" className="w-full text-white/80 hover:text-white hover:bg-white/10 text-xs sm:text-sm">
                      ดูพยากรณ์ 7 วัน
                      <ChevronRight className="ml-1 sm:ml-2 w-3 h-3 sm:w-4 sm:h-4" />
                    </Button>
                  </Link>
                </Card>
              </div>
            </div>
            </div>
          </div>
        </section>

        {/* Quick Stats Bar */}
        <section className="bg-emerald-600 text-white py-4 sm:py-6">
          <div className="container">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-8">
              <div className="text-center p-2 sm:p-0">
                <div className="text-xl sm:text-2xl md:text-3xl font-bold">
                  {isLoadingPlanting ? "..." : formatArea(totalArea)}
                </div>
                <div className="text-[10px] sm:text-sm text-emerald-100">ไร่พื้นที่เกษตร</div>
              </div>
              <div className="text-center p-2 sm:p-0">
                <div className="text-xl sm:text-2xl md:text-3xl font-bold">
                  {isLoadingPrices ? "..." : priceInsights?.totalCrops || 0}
                </div>
                <div className="text-[10px] sm:text-sm text-emerald-100">ชนิดพืชติดตามราคา</div>
              </div>
              <div className="text-center p-2 sm:p-0">
                <div className="text-xl sm:text-2xl md:text-3xl font-bold">
                  {isLoadingProducts ? "..." : productStats?.total || 0}
                </div>
                <div className="text-[10px] sm:text-sm text-emerald-100">ผลิตภัณฑ์เกษตร</div>
              </div>
              <div className="text-center p-2 sm:p-0">
                <div className="text-xl sm:text-2xl md:text-3xl font-bold">77</div>
                <div className="text-[10px] sm:text-sm text-emerald-100">จังหวัดครอบคลุม</div>
              </div>
            </div>
          </div>
        </section>

        {/* Dashboard Grid */}
        <section className="container py-8 sm:py-12 lg:py-16">
          <div className="text-center mb-6 sm:mb-10">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-800 mb-1 sm:mb-2">
              ข้อมูลสำคัญวันนี้
            </h2>
            <p className="text-sm sm:text-base text-slate-500">อัปเดตอัตโนมัติจากแหล่งข้อมูลที่เชื่อถือได้</p>
          </div>

          <div className="grid md:grid-cols-2 gap-4 sm:gap-6 overflow-hidden">
            {/* Prices Card */}
            <Card className="p-4 sm:p-6 bg-white border-slate-200 hover:shadow-lg transition-shadow min-w-0 overflow-hidden">
              <div className="flex items-center justify-between mb-4 sm:mb-5">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-100 rounded-lg sm:rounded-xl flex items-center justify-center">
                    <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm sm:text-base text-slate-800">ราคาผลผลิต</h3>
                    <p className="text-[10px] sm:text-xs text-slate-500">อัปเดตล่าสุด</p>
                  </div>
                </div>
                <Link to="/prices">
                  <Button variant="ghost" size="sm" className="text-blue-600 text-xs sm:text-sm px-2 sm:px-3">
                    ดูทั้งหมด
                    <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 ml-1" />
                  </Button>
                </Link>
              </div>

              {isLoadingPrices ? (
                <div className="space-y-2 sm:space-y-3">
                  <Skeleton className="h-14 sm:h-16 w-full" />
                  <Skeleton className="h-14 sm:h-16 w-full" />
                </div>
              ) : priceInsights ? (
                <div className="space-y-2 sm:space-y-3">
                  {/* Top Gainer */}
                  <div className="flex items-center justify-between p-3 sm:p-4 bg-emerald-50 rounded-lg sm:rounded-xl border border-emerald-100">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-sm sm:text-base text-slate-800 truncate">{priceInsights.topGainer?.name || '-'}</div>
                        <div className="text-[10px] sm:text-sm text-slate-500">ราคาขึ้นสูงสุด</div>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0 ml-2">
                      <div className="font-bold text-sm sm:text-base text-emerald-600">
                        +{priceInsights.topGainer?.change?.toFixed(1) || 0}%
                      </div>
                      <div className="text-[10px] sm:text-sm text-slate-500">
                        ฿{priceInsights.topGainer?.price?.toLocaleString() || 0}
                      </div>
                    </div>
                  </div>

                  {/* Top Loser */}
                  <div className="flex items-center justify-between p-3 sm:p-4 bg-red-50 rounded-lg sm:rounded-xl border border-red-100">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <TrendingDown className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-sm sm:text-base text-slate-800 truncate">{priceInsights.topLoser?.name || '-'}</div>
                        <div className="text-[10px] sm:text-sm text-slate-500">ราคาลงมากสุด</div>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0 ml-2">
                      <div className="font-bold text-sm sm:text-base text-red-600">
                        {priceInsights.topLoser?.change?.toFixed(1) || 0}%
                      </div>
                      <div className="text-[10px] sm:text-sm text-slate-500">
                        ฿{priceInsights.topLoser?.price?.toLocaleString() || 0}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6 sm:py-8 text-slate-500 text-sm">ไม่พบข้อมูล</div>
              )}
            </Card>

            {/* Planting Areas Card */}
            <Card className="p-4 sm:p-6 bg-white border-slate-200 hover:shadow-lg transition-shadow min-w-0 overflow-hidden">
              <div className="flex items-center justify-between mb-4 sm:mb-5">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-emerald-100 rounded-lg sm:rounded-xl flex items-center justify-center">
                    <MapIcon className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm sm:text-base text-slate-800">พื้นที่เพาะปลูก</h3>
                    <p className="text-[10px] sm:text-xs text-slate-500">พืชยอดนิยม</p>
                  </div>
                </div>
                <Link to="/planting-areas">
                  <Button variant="ghost" size="sm" className="text-emerald-600 text-xs sm:text-sm px-2 sm:px-3">
                    ดูทั้งหมด
                    <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 ml-1" />
                  </Button>
                </Link>
              </div>

              {isLoadingPlanting ? (
                <div className="space-y-2 sm:space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-8 sm:h-10 w-full" />
                  ))}
                </div>
              ) : (
                <div className="space-y-2 sm:space-y-3">
                  {plantingData.map((crop, index) => (
                    <div key={crop.name} className="flex items-center gap-2 sm:gap-3">
                      <div className="w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center text-base sm:text-xl flex-shrink-0">
                        {crop.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5 sm:mb-1">
                          <span className="font-medium text-xs sm:text-sm text-slate-700 truncate">{crop.name}</span>
                          <span className="text-[10px] sm:text-sm text-slate-500 flex-shrink-0 ml-2">
                            {formatArea(crop.area)} ไร่
                          </span>
                        </div>
                        <div className="h-1.5 sm:h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              index === 0 ? 'bg-emerald-500' :
                              index === 1 ? 'bg-blue-500' :
                              index === 2 ? 'bg-amber-500' :
                              index === 3 ? 'bg-purple-500' :
                              'bg-slate-400'
                            }`}
                            style={{ width: `${(crop.area / plantingData[0].area) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Products Card */}
            <Card className="p-4 sm:p-6 bg-white border-slate-200 hover:shadow-lg transition-shadow min-w-0 overflow-hidden">
              <div className="flex items-center justify-between mb-4 sm:mb-5">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-orange-100 rounded-lg sm:rounded-xl flex items-center justify-center">
                    <Package className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm sm:text-base text-slate-800">ผลิตภัณฑ์เกษตร</h3>
                    <p className="text-[10px] sm:text-xs text-slate-500">ICP Ladda</p>
                  </div>
                </div>
                <Link to="/products">
                  <Button variant="ghost" size="sm" className="text-orange-600 text-xs sm:text-sm px-2 sm:px-3">
                    ดูทั้งหมด
                    <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 ml-1" />
                  </Button>
                </Link>
              </div>

              {isLoadingProducts ? (
                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                  {[...Array(4)].map((_, i) => (
                    <Skeleton key={i} className="h-16 sm:h-20" />
                  ))}
                </div>
              ) : productStats ? (
                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                  {productStats.categories.slice(0, 4).map((cat) => {
                    const icons: Record<string, typeof Bug> = {
                      "กำจัดแมลง": Bug,
                      "กำจัดวัชพืช": Leaf,
                      "ป้องกันโรค": Shield,
                      "ปุ๋ยและสารบำรุง": Sprout,
                      "อื่นๆ": Beaker
                    };
                    const colors: Record<string, string> = {
                      "กำจัดแมลง": "bg-red-50 text-red-600 border-red-100",
                      "กำจัดวัชพืช": "bg-green-50 text-green-600 border-green-100",
                      "ป้องกันโรค": "bg-blue-50 text-blue-600 border-blue-100",
                      "ปุ๋ยและสารบำรุง": "bg-emerald-50 text-emerald-600 border-emerald-100",
                      "อื่นๆ": "bg-purple-50 text-purple-600 border-purple-100"
                    };
                    const Icon = icons[cat.name] || Package;
                    const colorClass = colors[cat.name] || "bg-slate-50 text-slate-600 border-slate-100";

                    return (
                      <div
                        key={cat.name}
                        className={`p-3 sm:p-4 rounded-lg sm:rounded-xl border ${colorClass}`}
                      >
                        <Icon className="w-4 h-4 sm:w-5 sm:h-5 mb-1 sm:mb-2" />
                        <div className="text-xl sm:text-2xl font-bold">{cat.count}</div>
                        <div className="text-[10px] sm:text-xs opacity-80 truncate">{cat.name}</div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-6 sm:py-8 text-slate-500 text-sm">ไม่พบข้อมูล</div>
              )}
            </Card>

            {/* Weather Forecast Card */}
            <Card className="p-4 sm:p-6 bg-white border-slate-200 hover:shadow-lg transition-shadow min-w-0 overflow-hidden">
              <div className="flex items-center justify-between mb-4 sm:mb-5">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-sky-100 rounded-lg sm:rounded-xl flex items-center justify-center">
                    <Cloud className="w-4 h-4 sm:w-5 sm:h-5 text-sky-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm sm:text-base text-slate-800">พยากรณ์อากาศ</h3>
                    <p className="text-[10px] sm:text-xs text-slate-500">7 วันข้างหน้า</p>
                  </div>
                </div>
                <Link to="/weather">
                  <Button variant="ghost" size="sm" className="text-sky-600 text-xs sm:text-sm px-2 sm:px-3">
                    ดูทั้งหมด
                    <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 ml-1" />
                  </Button>
                </Link>
              </div>

              {isLoadingWeather ? (
                <div className="flex gap-1.5 sm:gap-2 overflow-hidden">
                  {[...Array(7)].map((_, i) => (
                    <Skeleton key={i} className="h-20 sm:h-24 w-12 sm:w-16 flex-shrink-0" />
                  ))}
                </div>
              ) : weatherData ? (
                <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-hide">
                  {weatherData.forecast.map((day, index) => (
                    <div
                      key={index}
                      className={`flex-shrink-0 w-12 sm:w-16 p-2 sm:p-3 rounded-lg sm:rounded-xl text-center ${
                        index === 0 ? 'bg-sky-50 border border-sky-200' : 'bg-slate-50'
                      }`}
                    >
                      <div className="text-[10px] sm:text-xs font-medium text-slate-600 mb-0.5 sm:mb-1 truncate">
                        {index === 0 ? 'วันนี้' : day.dayName}
                      </div>
                      {getWeatherIcon(day.weatherCode, "w-6 h-6 sm:w-8 sm:h-8 mx-auto mb-0.5 sm:mb-1")}
                      <div className="text-xs sm:text-sm font-bold text-slate-800">{day.tempMax}°</div>
                      <div className="text-[10px] sm:text-xs text-slate-400">{day.tempMin}°</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 sm:py-8 text-slate-500 text-sm">ไม่พบข้อมูล</div>
              )}
            </Card>
          </div>
        </section>

        {/* AI Assistant CTA */}
        <section className="bg-gradient-to-br from-slate-800 to-slate-900 text-white py-10 sm:py-12 lg:py-16">
          <div className="container text-center">
            <div className="inline-flex items-center gap-2 mb-3 sm:mb-4 px-3 py-1.5 bg-white/10 rounded-full">
              <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 text-amber-400" />
              <span className="text-xs sm:text-sm">AI ผู้ช่วยเกษตร</span>
            </div>

            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-3 sm:mb-4">
              มีคำถามเกี่ยวกับการเกษตร?
            </h2>
            <p className="text-sm sm:text-base text-white/70 mb-6 sm:mb-8 max-w-xl mx-auto">
              ปรึกษา AI ที่ฉลาดด้านการเกษตร ตอบคำถามและให้คำแนะนำด้านการเพาะปลูก ศัตรูพืช และอื่นๆ
            </p>

            <Link to="/ai-chat">
              <Button size="lg" className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700">
                เริ่มสนทนากับ AI
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
      <BackToTop />
    </div>
  );
};

export default Index;
