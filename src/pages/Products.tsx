import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BackToTop } from "@/components/BackToTop";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Search,
  Shield,
  RefreshCw,
  AlertCircle,
  Package,
  Filter,
  ChevronRight,
  ExternalLink,
  Wheat,
  X,
  Info,
  FlaskConical,
  Target,
  Droplets,
} from "lucide-react";
import { useState, useMemo } from "react";
import { useProducts, defaultCategories, categoryIcons } from "@/hooks/useProducts";
import type { Product } from "@/services/productsApi";

// Category color mapping for visual distinction
const categoryColors: Record<string, { bg: string; text: string; border: string; gradient: string }> = {
  "กำจัดวัชพืช": {
    bg: "bg-emerald-100",
    text: "text-emerald-700",
    border: "border-emerald-200",
    gradient: "from-emerald-500 to-green-600"
  },
  "กำจัดแมลง": {
    bg: "bg-red-100",
    text: "text-red-700",
    border: "border-red-200",
    gradient: "from-red-500 to-orange-600"
  },
  "ป้องกันโรค": {
    bg: "bg-blue-100",
    text: "text-blue-700",
    border: "border-blue-200",
    gradient: "from-blue-500 to-cyan-600"
  },
  "ปุ๋ยและสารบำรุง": {
    bg: "bg-amber-100",
    text: "text-amber-700",
    border: "border-amber-200",
    gradient: "from-amber-500 to-yellow-600"
  },
  "อื่นๆ": {
    bg: "bg-purple-100",
    text: "text-purple-700",
    border: "border-purple-200",
    gradient: "from-purple-500 to-violet-600"
  },
};

// Icons8 CDN for specific crops
const ICONS8_BASE = "https://img.icons8.com/color/48";

// Crop config with icons and short names for filter display
const cropConfigs: { id: string; icon: string; short: string }[] = [
  { id: "ทุกชนิด", icon: "🌱", short: "ทุกชนิด" },
  { id: "ข้าว", icon: "🌾", short: "ข้าว" },
  { id: "อ้อย", icon: `${ICONS8_BASE}/sugarcane.png`, short: "อ้อย" },
  { id: "ข้าวโพด", icon: "🌽", short: "ข้าวโพด" },
  { id: "มันสำปะหลัง", icon: "🥔", short: "มัน" },
  { id: "ทุเรียน", icon: `${ICONS8_BASE}/durian.png`, short: "ทุเรียน" },
  { id: "มะม่วง", icon: "🥭", short: "มะม่วง" },
  { id: "ลำไย", icon: "🌰", short: "ลำไย" },
  { id: "ยางพารา", icon: "🌳", short: "ยาง" },
  { id: "ปาล์ม", icon: "🌴", short: "ปาล์ม" },
];

// Category config with icons
const categoryConfigs: { id: string; icon: string }[] = [
  { id: "ทั้งหมด", icon: "📦" },
  { id: "กำจัดวัชพืช", icon: "🌿" },
  { id: "กำจัดแมลง", icon: "🐛" },
  { id: "ป้องกันโรค", icon: "🛡️" },
  { id: "ปุ๋ยและสารบำรุง", icon: "🌱" },
];

// Helper to render icon (emoji or image)
const FilterIcon = ({ icon, className = "w-4 h-4" }: { icon: string; className?: string }) => {
  if (icon.startsWith("http")) {
    return <img src={icon} alt="" className={className} />;
  }
  return <span className="text-sm">{icon}</span>;
};

// Normalize crop name to standard name
const normalizeCropName = (crop: string): string => {
  // ข้าวโพดเลี้ยงสัตว์ → ข้าวโพด
  if (crop.includes('ข้าวโพด')) return 'ข้าวโพด';
  // นาหว่านข้าวแห้ง, นาหวานน้ำตม → ข้าว
  if (crop.includes('นาหว่าน') || crop.includes('นาหวาน')) return 'ข้าว';
  // Other crops containing ข้าว (but not ข้าวโพด) → ข้าว
  if (crop.includes('ข้าว')) return 'ข้าว';
  return crop;
};

// Crop icons mapping
const getCropIcon = (crop: string) => {
  const normalized = normalizeCropName(crop);

  // Check cropConfigs first with normalized name
  const config = cropConfigs.find(c => normalized === c.id || c.id.includes(normalized) || normalized.includes(c.id));
  if (config) return config.icon;

  // Fallback matching
  if (crop.includes('ข้าวโพด')) return '🌽';
  if (crop.includes('ข้าว') || crop.includes('นาหว่าน') || crop.includes('นาหวาน')) return '🌾';
  if (crop.includes('มัน')) return '🥔';
  if (crop.includes('อ้อย')) return `${ICONS8_BASE}/sugarcane.png`;
  if (crop.includes('ทุเรียน')) return `${ICONS8_BASE}/durian.png`;
  if (crop.includes('ลำไย')) return '🌰';
  if (crop.includes('มะม่วง')) return '🥭';
  if (crop.includes('ยาง')) return '🌳';
  if (crop.includes('ปาล์ม')) return '🌴';
  return '🌱';
};

// Get short display name for crop filter
const getCropShortName = (crop: string): string => {
  // Special rice types - show distinctive names
  if (crop.includes('นาหว่านข้าวแห้ง') || crop === 'นาหว่านข้าวแห้ง') return 'ข้าวนาแห้ง';
  if (crop.includes('นาหว่านน้ำตม') || crop.includes('นาหวานน้ำตม')) return 'ข้าวนาตม';

  // Shorten long names
  if (crop.includes('ข้าวโพดเลี้ยงสัตว์')) return 'ข้าวโพด';
  if (crop.includes('มันสำปะหลัง')) return 'มัน';
  if (crop.includes('ยางพารา')) return 'ยาง';

  // Check cropConfigs
  const normalized = normalizeCropName(crop);
  const config = cropConfigs.find(c => normalized === c.id);
  if (config) return config.short;

  // Truncate if too long
  return crop.length > 8 ? crop.substring(0, 7) + '…' : crop;
};

const Products = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ทั้งหมด");
  const [selectedCrop, setSelectedCrop] = useState("ทุกชนิด");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const { data: productsData, isLoading, isError, error, refetch, isFetching } = useProducts();

  const products = productsData?.products ?? [];
  const crops = productsData?.crops ?? ['ทุกชนิด'];

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.benefits.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.commonName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === "ทั้งหมด" || product.category === selectedCategory;
      const matchesCrop = selectedCrop === "ทุกชนิด" || product.crop === selectedCrop;
      return matchesSearch && matchesCategory && matchesCrop;
    });
  }, [products, searchTerm, selectedCategory, selectedCrop]);

  // Calculate stats
  const stats = useMemo(() => {
    const categoryCount: Record<string, number> = {};
    const cropCount: Record<string, number> = {};

    products.forEach(p => {
      categoryCount[p.category] = (categoryCount[p.category] || 0) + 1;
      cropCount[p.crop] = (cropCount[p.crop] || 0) + 1;
    });

    const topCategory = Object.entries(categoryCount)
      .sort((a, b) => b[1] - a[1])[0];
    const topCrop = Object.entries(cropCount)
      .sort((a, b) => b[1] - a[1])[0];

    return {
      total: products.length,
      categoryCount,
      cropCount,
      topCategory: topCategory ? { name: topCategory[0], count: topCategory[1] } : null,
      topCrop: topCrop ? { name: topCrop[0], count: topCrop[1] } : null,
      uniqueCrops: Object.keys(cropCount).length,
      uniqueCategories: Object.keys(categoryCount).length,
    };
  }, [products]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50/30">
      <Header />

      <main className="pt-16">
        <div className="container px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Error State */}
        {isError && (
          <Card className="p-8 mb-8 border-red-200 bg-red-50 animate-fade-in">
            <div className="flex items-center gap-4">
              <AlertCircle className="w-8 h-8 text-red-500" />
              <div>
                <h3 className="font-semibold text-red-700">ไม่สามารถโหลดข้อมูลผลิตภัณฑ์ได้</h3>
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

        {/* Main Content */}
        {!isLoading && !isError && (
          <>
            {/* Hero Section - Infographic Style */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 p-6 sm:p-10 mb-8 text-white">
              {/* Background Pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2" />
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2" />
              </div>

              <div className="relative z-10">
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                  <div>
                    <div className="flex items-center gap-2 text-white/80 text-sm mb-2">
                      <Package className="w-4 h-4" />
                      <span>ICP Ladda Products</span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold">ผลิตภัณฑ์อารักขาพืช</h1>
                    <p className="text-white/80 mt-1">สารกำจัดศัตรูพืช ปุ๋ย และสารบำรุง</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => refetch()}
                      disabled={isFetching}
                      className="bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur"
                    >
                      <RefreshCw className={`w-4 h-4 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
                      รีเฟรช
                    </Button>
                    <a
                      href="https://www.icpladda.com/product-category/%E0%B8%AA%E0%B8%B4%E0%B8%99%E0%B8%84%E0%B9%89%E0%B8%B2%E0%B8%97%E0%B8%B1%E0%B9%89%E0%B8%87%E0%B8%AB%E0%B8%A1%E0%B8%94/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span className="hidden sm:inline">เว็บไซต์</span>
                    </a>
                  </div>
                </div>

                {/* Big Stats Row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-white/10 backdrop-blur rounded-2xl p-4 text-center">
                    <div className="text-4xl sm:text-5xl font-bold">{stats.total}</div>
                    <div className="text-white/80 text-sm mt-1">ผลิตภัณฑ์</div>
                  </div>
                  <div className="bg-white/10 backdrop-blur rounded-2xl p-4 text-center">
                    <div className="text-4xl sm:text-5xl font-bold">{stats.uniqueCategories}</div>
                    <div className="text-white/80 text-sm mt-1">ประเภท</div>
                  </div>
                  <div className="bg-white/10 backdrop-blur rounded-2xl p-4 text-center">
                    <div className="text-4xl sm:text-5xl font-bold">{stats.uniqueCrops}</div>
                    <div className="text-white/80 text-sm mt-1">ชนิดพืช</div>
                  </div>
                  <div className="bg-white/10 backdrop-blur rounded-2xl p-4 text-center">
                    <div className="text-2xl sm:text-3xl font-bold">ICP</div>
                    <div className="text-white/80 text-sm mt-1">Ladda</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Compact Stats Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {Object.entries(stats.categoryCount).slice(0, 4).map(([category, count]) => {
                const colors = categoryColors[category] || categoryColors["อื่นๆ"];
                const IconComponent = categoryIcons[category as keyof typeof categoryIcons];
                return (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(selectedCategory === category ? 'ทั้งหมด' : category)}
                    className={`p-3 rounded-xl transition-all text-left ${
                      selectedCategory === category
                        ? 'ring-2 ring-emerald-500 bg-white shadow-lg'
                        : 'bg-white/60 hover:bg-white hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${colors.gradient} flex items-center justify-center`}>
                        {IconComponent && <IconComponent className="w-3.5 h-3.5 text-white" />}
                      </div>
                      <span className="text-lg font-bold text-slate-800">{count}</span>
                    </div>
                    <div className="text-xs text-slate-500 truncate">{category}</div>
                  </button>
                );
              })}
            </div>

            {/* Compact Search Bar */}
            <div className="relative mb-4">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="ค้นหาผลิตภัณฑ์..."
                className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </>
        )}
        </div>

        {/* Sticky Filter Bar - 2 Rows */}
        {!isLoading && !isError && (
          <div className="sticky-filter bg-white/95 backdrop-blur-sm border-b border-slate-200/50 shadow-sm">
            <div className="container px-4 sm:px-6 lg:px-8 py-2 space-y-2">
              {/* Row 1: Crop Pills */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 text-slate-500 flex-shrink-0">
                  <Wheat className="w-3.5 h-3.5" />
                  <span className="text-xs font-medium">พืช:</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(() => {
                    const orderedCrops: string[] = [];
                    cropConfigs.forEach(config => {
                      if (config.id === 'ทุกชนิด') {
                        orderedCrops.push(config.id);
                      } else {
                        const matchingCrops = crops.filter(c => normalizeCropName(c) === config.id);
                        matchingCrops.forEach(c => {
                          if (!orderedCrops.includes(c)) orderedCrops.push(c);
                        });
                      }
                    });
                    const remainingCrops = crops
                      .filter(crop => !orderedCrops.includes(crop))
                      .sort((a, b) => a.localeCompare(b, 'th'));
                    orderedCrops.push(...remainingCrops);
                    return orderedCrops.map((crop) => {
                      const icon = getCropIcon(crop);
                      const shortName = getCropShortName(crop);
                      const isImage = icon.startsWith('http');
                      return (
                        <button
                          key={crop}
                          onClick={() => setSelectedCrop(crop)}
                          title={crop}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                            selectedCrop === crop
                              ? 'bg-emerald-500 text-white shadow-md'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {isImage ? (
                            <img src={icon} alt="" className="w-3.5 h-3.5" />
                          ) : (
                            <span className="text-xs">{icon}</span>
                          )}
                          {shortName}
                        </button>
                      );
                    });
                  })()}
                </div>
              </div>

              {/* Row 2: Category Pills */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 text-slate-500 flex-shrink-0">
                  <Filter className="w-3.5 h-3.5" />
                  <span className="text-xs font-medium">ประเภท:</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {categoryConfigs.map((config) => {
                    const colors = categoryColors[config.id];
                    const shortCat = config.id === 'ปุ๋ยและสารบำรุง' ? 'ปุ๋ย' : config.id;
                    return (
                      <button
                        key={config.id}
                        onClick={() => setSelectedCategory(config.id)}
                        title={config.id}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                          selectedCategory === config.id
                            ? colors
                              ? `${colors.bg} ${colors.text} shadow-md border ${colors.border}`
                              : 'bg-slate-700 text-white shadow-md'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        <span className="text-xs">{config.icon}</span>
                        {shortCat}
                        {config.id !== "ทั้งหมด" && stats.categoryCount[config.id] && (
                          <span className={`text-[10px] ${
                            selectedCategory === config.id ? 'opacity-70' : 'text-slate-400'
                          }`}>
                            ({stats.categoryCount[config.id]})
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => refetch()}
                  disabled={isFetching}
                  className="text-slate-400 hover:text-slate-600 p-1.5 h-auto flex-shrink-0 ml-auto"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Products Content */}
        <div className="container px-4 sm:px-6 lg:px-8 py-4">
        {!isLoading && !isError && (
          <>
            {/* Results Count */}
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-slate-500">
                พบ <span className="font-semibold text-slate-700">{filteredProducts.length}</span> ผลิตภัณฑ์
                {selectedCategory !== "ทั้งหมด" && (
                  <span className="ml-1">ในหมวด {selectedCategory}</span>
                )}
                {selectedCrop !== "ทุกชนิด" && (
                  <span className="ml-1">สำหรับ{selectedCrop}</span>
                )}
              </p>
            </div>

            {/* Products Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {filteredProducts.map((product, index) => {
                const colors = categoryColors[product.category] || categoryColors["อื่นๆ"];
                const IconComponent = categoryIcons[product.category];
                const cropIcon = getCropIcon(product.crop);

                return (
                  <Card
                    key={`${product.name}-${product.crop}-${index}`}
                    className="group p-5 hover:shadow-xl transition-all duration-300 bg-white/80 backdrop-blur border-0 shadow-md rounded-2xl overflow-hidden cursor-pointer"
                    style={{ animationDelay: `${Math.min(index * 30, 300)}ms` }}
                    onClick={() => setSelectedProduct(product)}
                  >
                    {/* Card Header */}
                    <div className="flex items-start gap-3 mb-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colors.gradient} flex items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform`}>
                        {IconComponent && <IconComponent className="w-6 h-6 text-white" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap gap-1.5 mb-1">
                          <Badge className={`${colors.bg} ${colors.text} ${colors.border} text-xs border`}>
                            {product.category}
                          </Badge>
                          <Badge variant="outline" className="text-xs bg-white">
                            {cropIcon} {product.crop}
                          </Badge>
                        </div>
                        <h3 className="text-lg font-bold text-slate-800 truncate group-hover:text-emerald-600 transition-colors">
                          {product.name}
                        </h3>
                        <p className="text-sm text-slate-500 truncate">{product.commonName}</p>
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="space-y-3">
                      <div className="p-3 bg-slate-50 rounded-xl">
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">คุณสมบัติ</div>
                        <p className="text-sm text-slate-700 line-clamp-2">{product.properties}</p>
                      </div>

                      <div className="p-3 bg-emerald-50 rounded-xl">
                        <div className="text-xs font-semibold text-emerald-600 uppercase tracking-wide mb-1">ประโยชน์</div>
                        <p className="text-sm text-slate-700 line-clamp-2">{product.benefits}</p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                        <div className="text-xs text-slate-400">คลิกเพื่อดูรายละเอียด</div>
                        <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            {filteredProducts.length === 0 && (
              <Card className="p-16 text-center bg-white/80 backdrop-blur border-0 shadow-lg rounded-2xl">
                <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center">
                  <Search className="w-8 h-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-700 mb-2">ไม่พบผลิตภัณฑ์</h3>
                <p className="text-slate-500">ลองเปลี่ยนคำค้นหาหรือตัวกรอง</p>
              </Card>
            )}

            {/* Safety Notice */}
            <Card className="p-6 mt-8 bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200/50 rounded-2xl">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center flex-shrink-0">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-amber-800 mb-2">คำเตือนความปลอดภัย</h3>
                  <ul className="text-sm text-amber-700 space-y-1">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      อ่านฉลากและคำแนะนำก่อนใช้งานทุกครั้ง
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      สวมใส่อุปกรณ์ป้องกันตามที่กำหนด
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      ปฏิบัติตามระยะเว้นเก็บเกี่ยวอย่างเคร่งครัด
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      เก็บให้พ้นมือเด็กและสัตว์เลี้ยง
                    </li>
                  </ul>
                </div>
              </div>
            </Card>

            {/* Data Source Info */}
            <div className="mt-8 text-center">
              <p className="text-sm text-slate-400">
                ข้อมูลผลิตภัณฑ์ ICP Ladda | อัปเดตล่าสุด |{" "}
                <a
                  href="https://www.icpladda.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-500 hover:underline"
                >
                  www.icpladda.com
                </a>
              </p>
            </div>
          </>
        )}

        {/* Product Detail Modal */}
        <Dialog open={!!selectedProduct} onOpenChange={() => setSelectedProduct(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            {selectedProduct && (() => {
              const colors = categoryColors[selectedProduct.category] || categoryColors["อื่นๆ"];
              const IconComponent = categoryIcons[selectedProduct.category];
              const cropIcon = getCropIcon(selectedProduct.crop);

              return (
                <>
                  <DialogHeader>
                    <div className="flex items-start gap-4">
                      <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${colors.gradient} flex items-center justify-center flex-shrink-0 shadow-lg`}>
                        {IconComponent && <IconComponent className="w-8 h-8 text-white" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-wrap gap-2 mb-2">
                          <Badge className={`${colors.bg} ${colors.text} ${colors.border} border`}>
                            {selectedProduct.category}
                          </Badge>
                          <Badge variant="outline" className="bg-white">
                            {cropIcon} {selectedProduct.crop}
                          </Badge>
                        </div>
                        <DialogTitle className="text-2xl font-bold text-slate-800">
                          {selectedProduct.name}
                        </DialogTitle>
                        <p className="text-slate-500 mt-1">{selectedProduct.commonName}</p>
                      </div>
                    </div>
                  </DialogHeader>

                  <div className="space-y-6 mt-6">
                    {/* Properties */}
                    <div className="p-4 bg-slate-50 rounded-2xl">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-200 flex items-center justify-center">
                          <FlaskConical className="w-4 h-4 text-slate-600" />
                        </div>
                        <h4 className="font-semibold text-slate-700">คุณสมบัติ</h4>
                      </div>
                      <p className="text-slate-600 leading-relaxed">{selectedProduct.properties || '-'}</p>
                    </div>

                    {/* Benefits */}
                    <div className="p-4 bg-emerald-50 rounded-2xl">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 rounded-lg bg-emerald-200 flex items-center justify-center">
                          <Target className="w-4 h-4 text-emerald-600" />
                        </div>
                        <h4 className="font-semibold text-emerald-700">ประโยชน์</h4>
                      </div>
                      <p className="text-slate-600 leading-relaxed">{selectedProduct.benefits || '-'}</p>
                    </div>

                    {/* Usage */}
                    <div className="p-4 bg-blue-50 rounded-2xl">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-200 flex items-center justify-center">
                          <Droplets className="w-4 h-4 text-blue-600" />
                        </div>
                        <h4 className="font-semibold text-blue-700">อัตราการใช้</h4>
                      </div>
                      <p className="text-slate-600 leading-relaxed">{selectedProduct.usage || '-'}</p>
                    </div>

                    {/* Safety Warning */}
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl">
                      <div className="flex items-center gap-2 mb-2">
                        <Shield className="w-5 h-5 text-amber-600" />
                        <h4 className="font-semibold text-amber-700">คำเตือน</h4>
                      </div>
                      <p className="text-sm text-amber-600">
                        กรุณาอ่านฉลากและปฏิบัติตามคำแนะนำอย่างเคร่งครัด สวมใส่อุปกรณ์ป้องกันขณะใช้งาน
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end mt-6">
                    <Button onClick={() => setSelectedProduct(null)} variant="outline">
                      ปิด
                    </Button>
                  </div>
                </>
              );
            })()}
          </DialogContent>
        </Dialog>
        </div>
      </main>

      <Footer />
      <BackToTop />
    </div>
  );
};

export default Products;
