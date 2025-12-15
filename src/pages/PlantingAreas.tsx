import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BackToTop } from "@/components/BackToTop";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  MapPin, Loader2, RefreshCw, TrendingUp, ChevronRight, ChevronDown, ChevronUp,
  Leaf, TreePine, Award, Crown, Target, Zap, Search, ArrowUpDown, ArrowUp, ArrowDown,
  Table as TableIcon, Grid3X3
} from "lucide-react";
import { useState, useEffect, useMemo, useRef } from "react";

const CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRcro3zkykwJT171b9RwV1IZ6fMAeoN17UYoLBX9It5fvh4p6r5YgoQAHrwrbzj13CakPPhk-p1nQSo/pub?gid=219846984&single=true&output=csv";

interface PlantingRecord {
  province: string;
  district: string;
  crop: string;
  area: number;
  year: number;
}

interface CropConfig {
  id: string;
  name: string;
  icon: string;
  keywords: string[];
  color: string;
  bgColor: string;
  lightBg: string;
}

// Icons8 CDN for Thai fruits (free with attribution)
const ICONS8_BASE = "https://img.icons8.com/color/48";
const ICONS8_ID = (id: string) => `https://img.icons8.com/?size=48&id=${id}&format=png`;

const cropConfigs: CropConfig[] = [
  // ลำดับ: ทั้งหมด, ข้าว, อ้อย, ข้าวโพด, มันสำปะหลัง, ทุเรียน, มะม่วง, ลำไย, แล้วเรียงตามอักษร
  { id: "all", name: "ทั้งหมด", icon: "🌱", keywords: [], color: "text-slate-600", bgColor: "bg-slate-500", lightBg: "bg-slate-50" },
  { id: "rice", name: "ข้าว", icon: "🌾", keywords: ["ข้าวนาปี", "ข้าวนาปรัง"], color: "text-amber-600", bgColor: "bg-amber-500", lightBg: "bg-amber-50" },
  { id: "sugarcane", name: "อ้อย", icon: `${ICONS8_BASE}/sugarcane.png`, keywords: ["อ้อย"], color: "text-green-600", bgColor: "bg-green-500", lightBg: "bg-green-50" },
  { id: "corn", name: "ข้าวโพด", icon: "🌽", keywords: ["ข้าวโพด"], color: "text-yellow-600", bgColor: "bg-yellow-400", lightBg: "bg-yellow-50" },
  { id: "cassava", name: "มันสำปะหลัง", icon: "🥔", keywords: ["มันสำปะหลัง"], color: "text-amber-700", bgColor: "bg-amber-600", lightBg: "bg-amber-50" },
  { id: "durian", name: "ทุเรียน", icon: `${ICONS8_BASE}/durian.png`, keywords: ["ทุเรียน"], color: "text-yellow-600", bgColor: "bg-yellow-500", lightBg: "bg-yellow-50" },
  { id: "mango", name: "มะม่วง", icon: "🥭", keywords: ["มะม่วง"], color: "text-orange-600", bgColor: "bg-orange-500", lightBg: "bg-orange-50" },
  { id: "longan", name: "ลำไย", icon: ICONS8_ID("Rh5w4VQKums7"), keywords: ["ลำไย"], color: "text-amber-700", bgColor: "bg-amber-600", lightBg: "bg-amber-50" },
  // เรียงตามอักษรไทย: เงาะ, ปาล์มน้ำมัน, มะพร้าว, มังคุด, ยางพารา, สับปะรด
  { id: "rambutan", name: "เงาะ", icon: ICONS8_ID("O6wEq2Z7IVfr"), keywords: ["เงาะ"], color: "text-red-600", bgColor: "bg-red-500", lightBg: "bg-red-50" },
  { id: "palm", name: "ปาล์มน้ำมัน", icon: "🌴", keywords: ["ปาล์มน้ำมัน", "ปาล์ม"], color: "text-lime-600", bgColor: "bg-lime-500", lightBg: "bg-lime-50" },
  { id: "coconut", name: "มะพร้าว", icon: "🥥", keywords: ["มะพร้าว"], color: "text-orange-600", bgColor: "bg-orange-400", lightBg: "bg-orange-50" },
  { id: "mangosteen", name: "มังคุด", icon: `${ICONS8_BASE}/mangosteen.png`, keywords: ["มังคุด"], color: "text-violet-600", bgColor: "bg-violet-500", lightBg: "bg-violet-50" },
  { id: "rubber", name: "ยางพารา", icon: "🌳", keywords: ["ยางพารา"], color: "text-emerald-600", bgColor: "bg-emerald-500", lightBg: "bg-emerald-50" },
  { id: "pineapple", name: "สับปะรด", icon: "🍍", keywords: ["สับปะรด"], color: "text-yellow-600", bgColor: "bg-yellow-400", lightBg: "bg-yellow-50" },
];

// Helper to render icon (emoji or image)
const CropIcon = ({ icon, className = "w-5 h-5" }: { icon: string; className?: string }) => {
  if (icon.startsWith("http")) {
    return <img src={icon} alt="" className={className} />;
  }
  return <span className="text-xl">{icon}</span>;
};

const REGIONS: Record<string, string[]> = {
  "ภาคเหนือ": ["เชียงใหม่", "เชียงราย", "ลำปาง", "ลำพูน", "แม่ฮ่องสอน", "น่าน", "พะเยา", "แพร่", "อุตรดิตถ์", "ตาก", "สุโขทัย", "กำแพงเพชร", "พิษณุโลก", "พิจิตร", "เพชรบูรณ์", "นครสวรรค์", "อุทัยธานี"],
  "ภาคอีสาน": ["นครราชสีมา", "ขอนแก่น", "อุบลราชธานี", "อุดรธานี", "ชัยภูมิ", "บุรีรัมย์", "สุรินทร์", "ศรีสะเกษ", "ร้อยเอ็ด", "กาฬสินธุ์", "สกลนคร", "นครพนม", "มุกดาหาร", "ยโสธร", "อำนาจเจริญ", "หนองคาย", "หนองบัวลำภู", "บึงกาฬ", "เลย", "มหาสารคาม"],
  "ภาคกลาง": ["กรุงเทพมหานคร", "นนทบุรี", "ปทุมธานี", "สมุทรปราการ", "นครปฐม", "สมุทรสาคร", "สุพรรณบุรี", "อยุธยา", "พระนครศรีอยุธยา", "อ่างทอง", "ลพบุรี", "สระบุรี", "สิงห์บุรี", "ชัยนาท", "นครนายก"],
  "ภาคตะวันออก": ["ชลบุรี", "ระยอง", "จันทบุรี", "ตราด", "ฉะเชิงเทรา", "ปราจีนบุรี", "สระแก้ว"],
  "ภาคตะวันตก": ["กาญจนบุรี", "ราชบุรี", "เพชรบุรี", "ประจวบคีรีขันธ์", "สมุทรสงคราม"],
  "ภาคใต้": ["สุราษฎร์ธานี", "นครศรีธรรมราช", "ภูเก็ต", "กระบี่", "พังงา", "ชุมพร", "ระนอง", "สงขลา", "ตรัง", "พัทลุง", "สตูล", "ยะลา", "ปัตตานี", "นราธิวาส"],
};

const getRegion = (province: string): string => {
  for (const [region, provinces] of Object.entries(REGIONS)) {
    if (provinces.some(p => province.includes(p) || p.includes(province))) {
      return region;
    }
  }
  return "ภาคกลาง"; // Default fallback
};

const matchCropId = (cropName: string): string => {
  for (const config of cropConfigs) {
    if (config.keywords.some(keyword => cropName.includes(keyword))) {
      return config.id;
    }
  }
  return "other";
};

const parseCSV = (csvText: string): PlantingRecord[] => {
  const lines = csvText.trim().split("\n");
  if (lines.length < 2) return [];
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
    if (values.length >= 5) {
      const area = parseFloat(values[3]?.replace(/,/g, "") || "0");
      if (!isNaN(area) && area > 0) {
        records.push({ province: values[0] || "", district: values[1] || "", crop: values[2] || "", area, year: parseInt(values[4]) || 2025 });
      }
    }
  }
  return records;
};

type SortField = 'province' | 'crop' | 'area' | 'region';
type SortDirection = 'asc' | 'desc';

const PlantingAreas = () => {
  const [selectedCrop, setSelectedCrop] = useState("all");
  const [data, setData] = useState<PlantingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAllProvinces, setShowAllProvinces] = useState(false);
  const [showAllCrops, setShowAllCrops] = useState(false);
  const [showAllPopularCrops, setShowAllPopularCrops] = useState(false);
  const [tableSearch, setTableSearch] = useState("");
  const [tableSortField, setTableSortField] = useState<SortField>('area');
  const [tableSortDirection, setTableSortDirection] = useState<SortDirection>('desc');
  const [matrixSortField, setMatrixSortField] = useState<string>('province');
  const [matrixSortDirection, setMatrixSortDirection] = useState<SortDirection>('asc');
  const [isTableInView, setIsTableInView] = useState(false);
  const matrixTableRef = useRef<HTMLDivElement>(null);

  // Scroll event to detect when matrix table reaches the top (for hiding crop filter)
  useEffect(() => {
    const handleScroll = () => {
      if (matrixTableRef.current) {
        const rect = matrixTableRef.current.getBoundingClientRect();
        // Hide crop filter when table is in view
        setIsTableInView(rect.top <= 120);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(CSV_URL);
      if (!response.ok) throw new Error("ไม่สามารถโหลดข้อมูลได้");
      const text = await response.text();
      setData(parseCSV(text));
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const availableCrops = useMemo(() => {
    const cropSet = new Set<string>();
    data.forEach(record => {
      const cropId = matchCropId(record.crop);
      if (cropId !== "other") cropSet.add(cropId);
    });
    return cropConfigs.filter(c => c.id === "all" || cropSet.has(c.id));
  }, [data]);

  const filteredData = useMemo(() => {
    if (selectedCrop === "all") return data;
    const config = cropConfigs.find(c => c.id === selectedCrop);
    if (!config) return data;
    return data.filter(record => config.keywords.some(keyword => record.crop.includes(keyword)));
  }, [data, selectedCrop]);

  const stats = useMemo(() => {
    const totalArea = filteredData.reduce((sum, r) => sum + r.area, 0);
    const uniqueProvinces = new Set(filteredData.map(r => r.province)).size;
    return { totalArea, uniqueProvinces };
  }, [filteredData]);

  const cropStats = useMemo(() => {
    const cropMap = new Map<string, { id: string; name: string; icon: string; area: number; provinces: Set<string>; config: CropConfig }>();
    data.forEach(record => {
      const cropId = matchCropId(record.crop);
      if (cropId === "other") return;
      const config = cropConfigs.find(c => c.id === cropId);
      if (!config) return;
      const existing = cropMap.get(cropId);
      if (existing) { existing.area += record.area; existing.provinces.add(record.province); }
      else cropMap.set(cropId, { id: cropId, name: config.name, icon: config.icon, area: record.area, provinces: new Set([record.province]), config });
    });
    return Array.from(cropMap.values()).sort((a, b) => b.area - a.area);
  }, [data]);

  const provinceStats = useMemo(() => {
    const provinceMap = new Map<string, { area: number; crops: Set<string>; region: string }>();
    filteredData.forEach(record => {
      const existing = provinceMap.get(record.province);
      if (existing) { existing.area += record.area; existing.crops.add(record.crop); }
      else provinceMap.set(record.province, { area: record.area, crops: new Set([record.crop]), region: getRegion(record.province) });
    });
    return Array.from(provinceMap.entries()).map(([name, data]) => ({ name, area: data.area, crops: Array.from(data.crops), region: data.region })).sort((a, b) => b.area - a.area);
  }, [filteredData]);

  const regionStats = useMemo(() => {
    const regionMap = new Map<string, { area: number; provinces: Set<string> }>();
    provinceStats.forEach(prov => {
      const existing = regionMap.get(prov.region);
      if (existing) { existing.area += prov.area; existing.provinces.add(prov.name); }
      else regionMap.set(prov.region, { area: prov.area, provinces: new Set([prov.name]) });
    });
    return Array.from(regionMap.entries()).map(([name, data]) => ({ name, area: data.area, provinceCount: data.provinces.size })).sort((a, b) => b.area - a.area);
  }, [provinceStats]);

  const formatArea = (area: number): string => {
    if (area >= 1000000) return `${(area / 1000000).toFixed(1)}`;
    if (area >= 1000) return `${(area / 1000).toFixed(0)}`;
    return area.toLocaleString();
  };

  const formatUnit = (area: number): string => {
    if (area >= 1000000) return "ล้านไร่";
    if (area >= 1000) return "พันไร่";
    return "ไร่";
  };

  const topProvinces = provinceStats.slice(0, 5);
  const totalAllCrops = cropStats.reduce((sum, c) => sum + c.area, 0);
  const selectedConfig = cropConfigs.find(c => c.id === selectedCrop);

  // Table data: aggregate by province + crop
  const tableData = useMemo(() => {
    const map = new Map<string, { province: string; crop: string; cropId: string; area: number; region: string }>();

    data.forEach(record => {
      const cropId = matchCropId(record.crop);
      if (cropId === "other") return;

      const key = `${record.province}-${cropId}`;
      const existing = map.get(key);
      const config = cropConfigs.find(c => c.id === cropId);

      if (existing) {
        existing.area += record.area;
      } else {
        map.set(key, {
          province: record.province,
          crop: config?.name || record.crop,
          cropId,
          area: record.area,
          region: getRegion(record.province)
        });
      }
    });

    let result = Array.from(map.values());

    // Filter by selected crop
    if (selectedCrop !== "all") {
      result = result.filter(r => r.cropId === selectedCrop);
    }

    // Search filter
    if (tableSearch.trim()) {
      const query = tableSearch.toLowerCase();
      result = result.filter(r =>
        r.province.toLowerCase().includes(query) ||
        r.crop.toLowerCase().includes(query) ||
        r.region.toLowerCase().includes(query)
      );
    }

    // Sort
    result.sort((a, b) => {
      let comparison = 0;
      switch (tableSortField) {
        case 'province':
          comparison = a.province.localeCompare(b.province, 'th');
          break;
        case 'crop':
          comparison = a.crop.localeCompare(b.crop, 'th');
          break;
        case 'area':
          comparison = a.area - b.area;
          break;
        case 'region':
          comparison = a.region.localeCompare(b.region, 'th');
          break;
      }
      return tableSortDirection === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [data, selectedCrop, tableSearch, tableSortField, tableSortDirection]);

  const handleTableSort = (field: SortField) => {
    if (tableSortField === field) {
      setTableSortDirection(tableSortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setTableSortField(field);
      setTableSortDirection(field === 'area' ? 'desc' : 'asc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (tableSortField !== field) return <ArrowUpDown className="w-3 h-3 opacity-40" />;
    return tableSortDirection === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />;
  };

  // Matrix table data: Province rows x Crop columns
  const matrixData = useMemo(() => {
    // Get crop IDs in the same order as cropConfigs (crop filter order), excluding "all"
    const availableCropIds = new Set(cropStats.map(c => c.id));
    const cropIds = cropConfigs
      .filter(c => c.id !== "all" && availableCropIds.has(c.id))
      .map(c => c.id);

    // Create province -> crop -> area mapping
    const provinceMap = new Map<string, { province: string; region: string; crops: Record<string, number>; total: number }>();

    data.forEach(record => {
      const cropId = matchCropId(record.crop);
      if (cropId === "other") return;

      const existing = provinceMap.get(record.province);
      if (existing) {
        existing.crops[cropId] = (existing.crops[cropId] || 0) + record.area;
        existing.total += record.area;
      } else {
        provinceMap.set(record.province, {
          province: record.province,
          region: getRegion(record.province),
          crops: { [cropId]: record.area },
          total: record.area
        });
      }
    });

    let result = Array.from(provinceMap.values());

    // Sort
    result.sort((a, b) => {
      let comparison = 0;
      if (matrixSortField === 'province') {
        comparison = a.province.localeCompare(b.province, 'th');
      } else if (matrixSortField === 'total') {
        comparison = a.total - b.total;
      } else {
        // Sort by specific crop
        comparison = (a.crops[matrixSortField] || 0) - (b.crops[matrixSortField] || 0);
      }
      return matrixSortDirection === 'asc' ? comparison : -comparison;
    });

    return { rows: result, cropIds };
  }, [data, cropStats, matrixSortField, matrixSortDirection]);

  const handleMatrixSort = (field: string) => {
    if (matrixSortField === field) {
      setMatrixSortDirection(matrixSortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setMatrixSortField(field);
      setMatrixSortDirection(field === 'province' ? 'asc' : 'desc');
    }
  };

  const MatrixSortIcon = ({ field }: { field: string }) => {
    if (matrixSortField !== field) return <ArrowUpDown className="w-3 h-3 opacity-40" />;
    return matrixSortDirection === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-amber-50">
        <Header />
        <main className="pt-16">
          <div className="container px-4 py-20 flex flex-col items-center justify-center">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-gradient-to-r from-emerald-400 to-amber-400 animate-pulse" />
              <Loader2 className="w-10 h-10 text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-spin" />
            </div>
            <p className="text-slate-500 mt-6">กำลังโหลดข้อมูลพื้นที่เพาะปลูก...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-amber-50">
        <Header />
        <main className="pt-16">
          <div className="container px-4 py-20 flex flex-col items-center justify-center">
            <p className="text-red-500 mb-4">{error}</p>
            <Button onClick={fetchData}><RefreshCw className="w-4 h-4 mr-2" />ลองใหม่</Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-amber-50">
      <Header />

      <main className="pt-16">
        {/* Hero Section - Infographic Style */}
        <div className="container px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="text-center mb-10 sm:mb-16">
          <Badge className="mb-4 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
            ข้อมูลปี 2568
          </Badge>
          <h1 className="text-3xl sm:text-5xl font-bold text-slate-800 mb-4">
            พื้นที่เพาะปลูก
            <span className="text-emerald-600">ประเทศไทย</span>
          </h1>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            ภาพรวมข้อมูลพื้นที่ปลูกพืชเศรษฐกิจสำคัญ จากกรมส่งเสริมการเกษตร
          </p>
        </div>

        {/* Big Number Hero */}
        <div className="relative mb-12 sm:mb-20">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl transform rotate-1 opacity-10" />
          <Card className="relative bg-white/80 backdrop-blur border-0 shadow-xl rounded-2xl overflow-hidden">
            <div className="p-6 sm:p-10">
              <div className="grid md:grid-cols-3 gap-8 items-center">
                {/* Main Stat */}
                <div className="md:col-span-2 text-center md:text-left">
                  <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-sm font-medium mb-4">
                    <Leaf className="w-4 h-4" />
                    พื้นที่รวมทั้งหมด
                  </div>
                  <div className="flex items-baseline gap-2 justify-center md:justify-start">
                    <span className="text-6xl sm:text-8xl font-black text-slate-800">
                      {formatArea(stats.totalArea)}
                    </span>
                    <span className="text-2xl sm:text-3xl font-medium text-slate-500">
                      {formatUnit(stats.totalArea)}
                    </span>
                  </div>
                  <p className="text-slate-500 mt-2">
                    จาก {stats.uniqueProvinces} จังหวัด • {filteredData.length.toLocaleString()} ชุดข้อมูล
                  </p>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-1 gap-4">
                  <div className="bg-amber-50 rounded-2xl p-4 text-center">
                    <div className="text-3xl font-bold text-amber-600">{cropStats.length}</div>
                    <div className="text-sm text-amber-700">ชนิดพืช</div>
                  </div>
                  <div className="bg-blue-50 rounded-2xl p-4 text-center">
                    <div className="text-3xl font-bold text-blue-600">{regionStats.length}</div>
                    <div className="text-sm text-blue-700">ภูมิภาค</div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
        </div>

        {/* Crop Filter Pills - Sticky (Compact) - Hides when table is in view */}
        <div className={`sticky-filter bg-white/95 backdrop-blur-sm border-b border-slate-200/50 shadow-sm transition-all duration-300 ${isTableInView ? 'opacity-0 -translate-y-full pointer-events-none' : 'opacity-100 translate-y-0'}`}>
          <div className="container px-4 sm:px-6 lg:px-8 py-2">
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500 font-medium whitespace-nowrap hidden sm:inline">เลือกพืช:</span>
              <div className="flex gap-1.5 overflow-x-auto scrollbar-hide flex-1">
                {availableCrops.map((crop) => {
                  const isSelected = selectedCrop === crop.id;
                  return (
                    <button
                      key={crop.id}
                      onClick={() => setSelectedCrop(crop.id)}
                      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap flex-shrink-0 ${
                        isSelected
                          ? `${crop.bgColor} text-white shadow-md`
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      <CropIcon icon={crop.icon} className="w-4 h-4" />
                      <span>{crop.name}</span>
                    </button>
                  );
                })}
              </div>
              <Button variant="ghost" size="sm" onClick={fetchData} className="text-slate-400 hover:text-slate-600 p-1.5 h-auto flex-shrink-0">
                <RefreshCw className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Infographic Grid */}
        <div className="container px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid lg:grid-cols-2 gap-6 sm:gap-8 mb-12">

          {/* Top 5 Crops - Podium Style */}
          {selectedCrop === "all" && cropStats.length > 0 && (
            <Card className="p-6 sm:p-8 bg-white/80 backdrop-blur border-0 shadow-lg rounded-2xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                  <Crown className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-800">พืชยอดนิยม</h2>
                  <p className="text-sm text-slate-500">เรียงตามพื้นที่ปลูก</p>
                </div>
              </div>

              {/* Podium for Top 3 - Order: 2nd (left), 1st (center), 3rd (right) */}
              <div className="flex items-end justify-center gap-2 mb-6 h-48">
                  {[1, 0, 2].map((rankIndex) => {
                    if (rankIndex >= cropStats.length) return null;
                    const crop = cropStats[rankIndex];
                    const rank = rankIndex + 1;
                    const height = rank === 1 ? "h-40" : rank === 2 ? "h-32" : "h-24";
                    const percentage = ((crop.area / totalAllCrops) * 100).toFixed(1);
                    const medalColors = {
                      1: "🥇",
                      2: "🥈",
                      3: "🥉"
                    };

                    return (
                      <button
                        key={crop.id}
                        onClick={() => setSelectedCrop(crop.id)}
                        className="flex flex-col items-center transition-transform hover:scale-105 group"
                      >
                        <div className="flex items-center gap-1 mb-1">
                          <span className="text-xl">{medalColors[rank as 1|2|3]}</span>
                          <CropIcon icon={crop.icon} className="w-8 h-8" />
                        </div>
                        <div className={`w-20 sm:w-24 ${height} ${crop.config.bgColor} rounded-t-2xl flex flex-col items-center justify-end pb-3 text-white relative overflow-hidden group-hover:shadow-lg transition-shadow`}>
                          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                          <span className="relative text-2xl font-bold">{rank}</span>
                          <span className="relative text-xs opacity-90">{percentage}%</span>
                        </div>
                        <div className="mt-2 text-center">
                          <div className="font-semibold text-slate-700 text-sm group-hover:text-emerald-600 transition-colors">{crop.name}</div>
                          <div className="text-xs text-slate-500">{formatArea(crop.area)} {formatUnit(crop.area)}</div>
                        </div>
                      </button>
                    );
                  })}
              </div>
              {/* Hint text */}
              <p className="text-center text-xs text-slate-400 mb-4">คลิกเพื่อดูรายละเอียดของแต่ละพืช</p>

              {/* Rest of crops */}
              <div className="space-y-3">
                {cropStats.slice(3, showAllPopularCrops ? cropStats.length : 8).map((crop, index) => {
                  const percentage = (crop.area / totalAllCrops) * 100;
                  return (
                    <button
                      key={crop.id}
                      onClick={() => setSelectedCrop(crop.id)}
                      className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group"
                    >
                      <span className="text-lg w-8 text-center text-slate-400 font-semibold">{index + 4}</span>
                      <CropIcon icon={crop.icon} className="w-6 h-6" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-slate-700 group-hover:text-slate-900">{crop.name}</span>
                          <span className="text-sm text-slate-500">{formatArea(crop.area)} {formatUnit(crop.area)}</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className={`h-full ${crop.config.bgColor} rounded-full transition-all duration-500`} style={{ width: `${percentage}%` }} />
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
                    </button>
                  );
                })}
              </div>

              {/* Expand button for more crops */}
              {cropStats.length > 8 && (
                <button
                  onClick={() => setShowAllPopularCrops(!showAllPopularCrops)}
                  className="w-full mt-4 pt-4 border-t border-slate-200 flex items-center justify-center gap-2 py-2 text-sm text-amber-600 hover:text-amber-700 transition-colors"
                >
                  {showAllPopularCrops ? (
                    <>
                      <ChevronUp className="w-4 h-4" />
                      ซ่อนพืชอื่นๆ
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" />
                      ดูเพิ่มเติม ({cropStats.length - 8} พืช)
                    </>
                  )}
                </button>
              )}
            </Card>
          )}

          {/* Top 5 Provinces */}
          <Card className={`p-6 sm:p-8 bg-white/80 backdrop-blur border-0 shadow-lg rounded-2xl ${selectedCrop !== "all" ? "lg:col-span-2" : ""}`}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
                <Target className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  {selectedCrop === "all" ? "จังหวัดเด่น" : `จังหวัดปลูก${selectedConfig?.name}มากสุด`}
                </h2>
                <p className="text-sm text-slate-500">5 อันดับแรก</p>
              </div>
            </div>

            <div className="space-y-4">
              {topProvinces.map((province, index) => {
                const percentage = stats.totalArea > 0 ? (province.area / stats.totalArea) * 100 : 0;
                const isTop = index < 3;

                return (
                  <div key={province.name} className="relative">
                    <div className={`flex items-center gap-4 p-4 rounded-2xl transition-all ${
                      index === 0 ? "bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-200" : "hover:bg-slate-50"
                    }`}>
                      {/* Rank Badge */}
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg ${
                        index === 0 ? "bg-gradient-to-br from-emerald-400 to-teal-500 text-white" :
                        index === 1 ? "bg-slate-200 text-slate-600" :
                        index === 2 ? "bg-amber-100 text-amber-600" :
                        "bg-slate-100 text-slate-500"
                      }`}>
                        {index + 1}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <span className="font-semibold text-slate-800">{province.name}</span>
                            <Badge variant="outline" className="ml-2 text-xs">{province.region}</Badge>
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-slate-800">{formatArea(province.area)}</span>
                            <span className="text-slate-500 text-sm ml-1">{formatUnit(province.area)}</span>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="relative h-3 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`absolute inset-y-0 left-0 rounded-full transition-all duration-700 ${
                              index === 0 ? "bg-gradient-to-r from-emerald-400 to-teal-500" :
                              selectedConfig?.bgColor || "bg-emerald-400"
                            }`}
                            style={{ width: `${Math.max(percentage * 4, 5)}%` }}
                          />
                        </div>
                        <div className="text-xs text-slate-500 mt-1">{percentage.toFixed(1)}% ของพื้นที่ทั้งหมด</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* เพิ่มเติม - แสดงจังหวัดที่เหลือ */}
            {provinceStats.length > 5 && (
              <div className="mt-4 pt-4 border-t border-slate-200">
                <button
                  onClick={() => setShowAllProvinces(!showAllProvinces)}
                  className="w-full flex items-center justify-center gap-2 py-2 text-sm text-slate-600 hover:text-emerald-600 transition-colors"
                >
                  {showAllProvinces ? (
                    <>
                      <ChevronUp className="w-4 h-4" />
                      ซ่อนจังหวัดอื่นๆ
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" />
                      เพิ่มเติม ({provinceStats.length - 5} จังหวัด)
                    </>
                  )}
                </button>

                {showAllProvinces && (
                  <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {provinceStats.slice(5).map((province, index) => {
                      const percentage = stats.totalArea > 0 ? (province.area / stats.totalArea) * 100 : 0;
                      return (
                        <div
                          key={province.name}
                          className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors"
                        >
                          <span className="text-xs text-slate-400 w-6 text-center">{index + 6}</span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-slate-700 truncate">{province.name}</span>
                              <span className="text-xs text-slate-500 ml-2 whitespace-nowrap">
                                {formatArea(province.area)} {formatUnit(province.area)}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 mt-0.5">
                              <Badge variant="outline" className="text-[10px] px-1 py-0">{province.region}</Badge>
                              <span className="text-[10px] text-slate-400">{percentage.toFixed(1)}%</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>

        {/* Regional Distribution - Map Style */}
        <Card className="p-6 sm:p-8 bg-white/80 backdrop-blur border-0 shadow-lg rounded-2xl mb-12">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center">
              <MapPin className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">การกระจายตามภูมิภาค</h2>
              <p className="text-sm text-slate-500">สัดส่วนพื้นที่เพาะปลูกแต่ละภาค</p>
            </div>
          </div>

          {/* Region Cards - Bento Grid Style */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {regionStats.map((region, index) => {
              const percentage = stats.totalArea > 0 ? (region.area / stats.totalArea) * 100 : 0;
              const isTop = index === 0;

              return (
                <div
                  key={region.name}
                  className={`relative overflow-hidden rounded-2xl p-4 transition-transform hover:scale-105 ${
                    isTop
                      ? "bg-gradient-to-br from-emerald-500 to-teal-600 text-white col-span-2 md:col-span-1"
                      : "bg-slate-50 hover:bg-slate-100"
                  }`}
                >
                  {isTop && (
                    <div className="absolute top-2 right-2">
                      <Award className="w-5 h-5 text-white/50" />
                    </div>
                  )}

                  <div className={`text-sm font-medium mb-2 ${isTop ? "text-white/80" : "text-slate-500"}`}>
                    {region.name}
                  </div>

                  <div className={`text-3xl font-bold mb-1 ${isTop ? "text-white" : "text-slate-800"}`}>
                    {percentage.toFixed(0)}%
                  </div>

                  <div className={`text-sm ${isTop ? "text-white/70" : "text-slate-500"}`}>
                    {formatArea(region.area)} {formatUnit(region.area)}
                  </div>

                  <div className={`text-xs mt-2 ${isTop ? "text-white/60" : "text-slate-400"}`}>
                    {region.provinceCount} จังหวัด
                  </div>

                  {/* Mini bar */}
                  <div className={`h-1 rounded-full mt-3 ${isTop ? "bg-white/30" : "bg-slate-200"}`}>
                    <div
                      className={`h-full rounded-full ${isTop ? "bg-white" : "bg-emerald-400"}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Key Insight Cards */}
        {selectedCrop === "all" && cropStats.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
            <Card className="p-5 bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200 rounded-2xl">
              <div className="flex items-center gap-2 text-amber-600 mb-3">
                <Crown className="w-5 h-5" />
                <span className="font-semibold">พืชยอดนิยม</span>
              </div>
              <div className="mb-1">{cropStats[0]?.icon && <CropIcon icon={cropStats[0].icon} className="w-8 h-8" />}</div>
              <div className="font-bold text-slate-800">{cropStats[0]?.name}</div>
              <div className="text-sm text-slate-500">
                {((cropStats[0]?.area / totalAllCrops) * 100).toFixed(1)}% ของพื้นที่ทั้งหมด
              </div>
            </Card>

            <Card className="p-5 bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200 rounded-2xl">
              <div className="flex items-center gap-2 text-emerald-600 mb-3">
                <MapPin className="w-5 h-5" />
                <span className="font-semibold">จังหวัดเกษตรกรรม</span>
              </div>
              <div className="text-2xl mb-1">📍</div>
              <div className="font-bold text-slate-800">{topProvinces[0]?.name}</div>
              <div className="text-sm text-slate-500">
                {formatArea(topProvinces[0]?.area || 0)} {formatUnit(topProvinces[0]?.area || 0)}
              </div>
            </Card>

            <Card className="p-5 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200 rounded-2xl">
              <div className="flex items-center gap-2 text-blue-600 mb-3">
                <Zap className="w-5 h-5" />
                <span className="font-semibold">ภูมิภาคหลัก</span>
              </div>
              <div className="text-2xl mb-1">🗺️</div>
              <div className="font-bold text-slate-800">{regionStats[0]?.name}</div>
              <div className="text-sm text-slate-500">
                {regionStats[0]?.provinceCount} จังหวัด
              </div>
            </Card>

            <Card className="p-5 bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200 rounded-2xl">
              <div className="flex items-center gap-2 text-purple-600 mb-3">
                <TreePine className="w-5 h-5" />
                <span className="font-semibold">พืชกระจายตัว</span>
              </div>
              <div className="mb-1">
                {cropStats.length > 0 && <CropIcon icon={cropStats.reduce((max, c) => c.provinces.size > max.provinces.size ? c : max, cropStats[0]).icon} className="w-8 h-8" />}
              </div>
              <div className="font-bold text-slate-800">
                {cropStats.reduce((max, c) => c.provinces.size > max.provinces.size ? c : max, cropStats[0])?.name}
              </div>
              <div className="text-sm text-slate-500">
                ปลูกใน {cropStats.reduce((max, c) => c.provinces.size > max.provinces.size ? c : max, cropStats[0])?.provinces.size} จังหวัด
              </div>
            </Card>
          </div>
        )}

        {/* Matrix Table: Province x Crops */}
        <div ref={matrixTableRef} className="mb-12">
          {/* Table Header - Fixed Title */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 px-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center">
                <Grid3X3 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800">ตารางพื้นที่เพาะปลูก</h2>
                <p className="text-sm text-slate-500">
                  {matrixData.rows.length} จังหวัด × {matrixData.cropIds.length} พืช
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="px-2 py-1 bg-slate-100 rounded">คลิกหัวคอลัมน์เพื่อ sort</span>
            </div>
          </div>

          {/* Matrix Table with internal scroll - thead sticky within container */}
          <Card className="overflow-hidden border-0 shadow-lg rounded-2xl">
            <div className="max-h-[70vh] overflow-auto">
              <table className="w-full border-collapse">
                <thead className="sticky top-0 z-20 bg-white shadow-sm">
                  <tr>
                    <th className="text-left p-2 sticky left-0 bg-white z-30 min-w-[120px] border-r border-b border-slate-200">
                      <button
                        onClick={() => handleMatrixSort('province')}
                        className="flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900"
                      >
                        <MapPin className="w-3 h-3" />
                        จังหวัด <MatrixSortIcon field="province" />
                      </button>
                    </th>
                    {matrixData.cropIds.map(cropId => {
                      const config = cropConfigs.find(c => c.id === cropId);
                      return (
                        <th key={cropId} className="text-center p-2 min-w-[70px] bg-white border-b border-slate-200">
                          <button
                            onClick={() => handleMatrixSort(cropId)}
                            className="flex flex-col items-center gap-0.5 mx-auto text-xs font-semibold text-slate-600 hover:text-slate-900"
                          >
                            <CropIcon icon={config?.icon || "🌱"} className="w-5 h-5" />
                            <span className="text-[10px] leading-tight">{config?.name}</span>
                            <MatrixSortIcon field={cropId} />
                          </button>
                        </th>
                      );
                    })}
                    <th className="text-center p-2 min-w-[80px] bg-emerald-50 border-l border-b border-slate-200">
                      <button
                        onClick={() => handleMatrixSort('total')}
                        className="flex flex-col items-center gap-0.5 mx-auto text-xs font-semibold text-emerald-700 hover:text-emerald-900"
                      >
                        <span>รวม</span>
                        <MatrixSortIcon field="total" />
                      </button>
                    </th>
                  </tr>
                </thead>
              <tbody>
                {matrixData.rows.length === 0 ? (
                  <tr>
                    <td colSpan={matrixData.cropIds.length + 2} className="p-8 text-center text-slate-500">
                      ไม่พบข้อมูล
                    </td>
                  </tr>
                ) : (
                  matrixData.rows.map((row, index) => (
                    <tr
                      key={row.province}
                      className={`border-b border-slate-100 hover:bg-slate-50/50 transition-colors ${index % 2 === 0 ? '' : 'bg-slate-50/30'}`}
                    >
                      <td className="p-2 sticky left-0 bg-white z-10 border-r border-slate-200">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-slate-400 w-5">{index + 1}</span>
                          <span className="font-medium text-slate-700 text-xs truncate max-w-[90px]">{row.province}</span>
                        </div>
                      </td>
                      {matrixData.cropIds.map(cropId => {
                        const area = row.crops[cropId] || 0;
                        const config = cropConfigs.find(c => c.id === cropId);
                        const maxArea = Math.max(...matrixData.rows.map(r => r.crops[cropId] || 0));
                        const intensity = maxArea > 0 ? (area / maxArea) : 0;

                        return (
                          <td key={cropId} className="p-1 text-center">
                            {area > 0 ? (
                              <div
                                className="rounded px-1 py-0.5 text-[10px] font-medium transition-colors"
                                style={{
                                  backgroundColor: `rgba(${config?.bgColor === 'bg-amber-500' ? '245,158,11' : config?.bgColor === 'bg-emerald-500' ? '16,185,129' : config?.bgColor === 'bg-green-500' ? '34,197,94' : config?.bgColor === 'bg-yellow-400' ? '250,204,21' : config?.bgColor === 'bg-amber-600' ? '217,119,6' : config?.bgColor === 'bg-yellow-500' ? '234,179,8' : config?.bgColor === 'bg-orange-600' ? '234,88,12' : config?.bgColor === 'bg-red-500' ? '239,68,68' : config?.bgColor === 'bg-lime-500' ? '132,204,22' : config?.bgColor === 'bg-orange-400' ? '251,146,60' : config?.bgColor === 'bg-violet-500' ? '139,92,246' : '16,185,129'}, ${0.15 + intensity * 0.5})`,
                                  color: intensity > 0.5 ? 'white' : 'inherit'
                                }}
                              >
                                {area >= 1000 ? `${(area / 1000).toFixed(0)}k` : area.toLocaleString()}
                              </div>
                            ) : (
                              <span className="text-slate-300 text-[10px]">-</span>
                            )}
                          </td>
                        );
                      })}
                      <td className="p-1 text-center bg-emerald-50/50 border-l border-slate-200">
                        <div className="text-xs font-semibold text-emerald-700">
                          {row.total >= 1000000 ? `${(row.total / 1000000).toFixed(1)}M` : row.total >= 1000 ? `${(row.total / 1000).toFixed(0)}k` : row.total.toLocaleString()}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot className="bg-slate-100 border-t-2 border-slate-300">
                <tr>
                  <td className="p-2 sticky left-0 bg-slate-100 z-10 border-r border-slate-200">
                    <span className="font-bold text-xs text-slate-700">รวมทั้งหมด</span>
                  </td>
                  {matrixData.cropIds.map(cropId => {
                    const total = matrixData.rows.reduce((sum, r) => sum + (r.crops[cropId] || 0), 0);
                    return (
                      <td key={cropId} className="p-1 text-center">
                        <span className="text-[10px] font-bold text-slate-700">
                          {total >= 1000000 ? `${(total / 1000000).toFixed(1)}M` : total >= 1000 ? `${(total / 1000).toFixed(0)}k` : total.toLocaleString()}
                        </span>
                      </td>
                    );
                  })}
                  <td className="p-2 text-center bg-emerald-100 border-l border-slate-200">
                    <span className="text-xs font-bold text-emerald-800">
                      {formatArea(totalAllCrops)} {formatUnit(totalAllCrops)}
                    </span>
                  </td>
                </tr>
              </tfoot>
              </table>
            </div>
          </Card>

          {/* Matrix Summary */}
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-blue-50 rounded-xl p-3 text-center">
              <div className="text-lg font-bold text-blue-600">{matrixData.rows.length}</div>
              <div className="text-xs text-blue-700">จังหวัด</div>
            </div>
            <div className="bg-amber-50 rounded-xl p-3 text-center">
              <div className="text-lg font-bold text-amber-600">{matrixData.cropIds.length}</div>
              <div className="text-xs text-amber-700">ชนิดพืช</div>
            </div>
            <div className="bg-emerald-50 rounded-xl p-3 text-center">
              <div className="text-lg font-bold text-emerald-600">
                {matrixData.rows.reduce((sum, r) => sum + Object.keys(r.crops).length, 0).toLocaleString()}
              </div>
              <div className="text-xs text-emerald-700">รายการข้อมูล</div>
            </div>
            <div className="bg-purple-50 rounded-xl p-3 text-center">
              <div className="text-lg font-bold text-purple-600">{formatArea(totalAllCrops)}</div>
              <div className="text-xs text-purple-700">{formatUnit(totalAllCrops)}</div>
            </div>
          </div>
        </div>

        {/* Data Source */}
        <div className="text-center py-8 border-t border-slate-200">
          <p className="text-sm text-slate-400">
            ข้อมูลจาก กรมส่งเสริมการเกษตร กระทรวงเกษตรและสหกรณ์ • ปี พ.ศ. 2568
          </p>
          <p className="text-xs text-slate-300 mt-2">
            Fruit icons by <a href="https://icons8.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-400">Icons8</a>
          </p>
        </div>
        </div>
      </main>

      <Footer />
      <BackToTop />
    </div>
  );
};

export default PlantingAreas;
