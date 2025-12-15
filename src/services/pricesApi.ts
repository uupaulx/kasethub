// Prices API service - fetches data from Google Sheets CSV

const CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRcro3zkykwJT171b9RwV1IZ6fMAeoN17UYoLBX9It5fvh4p6r5YgoQAHrwrbzj13CakPPhk-p1nQSo/pub?gid=107567008&single=true&output=csv';

export interface CropPriceData {
  crop: string;
  category: string;
  unit: string;
  yearlyData: { year: number; monthly: (number | null)[] }[];
}

export interface CurrentPrice {
  name: string;
  category: string;
  price: number;
  unit: string;
  change: number;
  previousPrice: number | null;
}

// Map crop names to categories and units
const cropConfig: Record<string, { category: string; unit: string }> = {
  'ข้าวเปลือกเจ้าหอมมะลิ 105': { category: 'ข้าว', unit: 'ตัน' },
  'ราคาข้าวเปลือกเจ้า ความชื้น 15%': { category: 'ข้าว', unit: 'ตัน' },
  'ข้าวเปลือกเหนียวนาปีเมล็ดยาว': { category: 'ข้าว', unit: 'ตัน' },
  'ข้าวโพดเลี้ยงสัตว์ความชื้น 14.5%': { category: 'ข้าวโพด', unit: 'กก.' },
  'หัวมันสำปะหลังสดคละ': { category: 'มันสำปะหลัง', unit: 'กก.' },
  'อ้อยโรงงาน': { category: 'อ้อย', unit: 'ตัน' },
  'ทุเรียนหมอนทอง': { category: 'ผลไม้', unit: 'กก.' },
  'ลำไยเกรด A': { category: 'ผลไม้', unit: 'กก.' },
};

// Display names for crops
const cropDisplayNames: Record<string, string> = {
  'ข้าวเปลือกเจ้าหอมมะลิ 105': 'ข้าวหอมมะลิ 105',
  'ราคาข้าวเปลือกเจ้า ความชื้น 15%': 'ข้าวเปลือกเจ้า',
  'ข้าวเปลือกเหนียวนาปีเมล็ดยาว': 'ข้าวเหนียวเมล็ดยาว',
  'ข้าวโพดเลี้ยงสัตว์ความชื้น 14.5%': 'ข้าวโพดเลี้ยงสัตว์',
  'หัวมันสำปะหลังสดคละ': 'มันสำปะหลัง',
  'อ้อยโรงงาน': 'อ้อยโรงงาน',
  'ทุเรียนหมอนทอง': 'ทุเรียนหมอนทอง',
  'ลำไยเกรด A': 'ลำไย A',
};

// Guess category from crop name
function guessCategory(cropName: string): string {
  const name = cropName.toLowerCase();
  if (name.includes('ข้าวเปลือก') || name.includes('ข้าวหอม') || name.includes('ข้าวเหนียว')) return 'ข้าว';
  if (name.includes('ข้าวโพด')) return 'ข้าวโพด';
  if (name.includes('มัน')) return 'มันสำปะหลัง';
  if (name.includes('อ้อย')) return 'อ้อย';
  if (name.includes('ทุเรียน') || name.includes('ลำไย') || name.includes('มะม่วง') || name.includes('ส้ม')) return 'ผลไม้';
  if (name.includes('ยาง')) return 'ยางพารา';
  if (name.includes('ปาล์ม')) return 'ปาล์ม';
  return 'อื่นๆ';
}

// Guess unit from crop name
function guessUnit(cropName: string): string {
  const name = cropName.toLowerCase();
  if (name.includes('ตัน') || name.includes('ข้าวเปลือก') || name.includes('อ้อย')) return 'ตัน';
  return 'กก.';
}

// Parse CSV text to structured data
function parseCSV(csvText: string): Map<string, Map<number, (number | null)[]>> {
  const lines = csvText.trim().split('\n');
  const dataMap = new Map<string, Map<number, (number | null)[]>>();

  // Skip header row
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    // Handle CSV parsing with potential empty values
    const values = line.split(',');

    if (values.length < 14) continue;

    const crop = values[0].trim();
    const year = parseInt(values[1], 10);

    if (!crop || isNaN(year)) continue;

    // Parse monthly values (columns 2-13)
    const monthly: (number | null)[] = [];
    for (let j = 2; j <= 13; j++) {
      const val = values[j]?.trim();
      if (!val || val === '') {
        monthly.push(null);
      } else {
        const num = parseFloat(val);
        monthly.push(isNaN(num) ? null : num);
      }
    }

    if (!dataMap.has(crop)) {
      dataMap.set(crop, new Map());
    }
    dataMap.get(crop)!.set(year, monthly);
  }

  return dataMap;
}

// Fetch and parse CSV data - NOW INCLUDES ALL CROPS
export async function fetchPricesData(): Promise<CropPriceData[]> {
  const response = await fetch(CSV_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch prices data: ${response.statusText}`);
  }

  const csvText = await response.text();
  const dataMap = parseCSV(csvText);

  const result: CropPriceData[] = [];

  dataMap.forEach((yearMap, crop) => {
    // Use predefined config if exists, otherwise auto-detect
    const config = cropConfig[crop] || {
      category: guessCategory(crop),
      unit: guessUnit(crop),
    };

    const yearlyData: { year: number; monthly: (number | null)[] }[] = [];

    // Sort years
    const years = Array.from(yearMap.keys()).sort((a, b) => a - b);

    for (const year of years) {
      yearlyData.push({
        year,
        monthly: yearMap.get(year)!,
      });
    }

    result.push({
      crop: cropDisplayNames[crop] || crop,
      category: config.category,
      unit: config.unit,
      yearlyData,
    });
  });

  return result;
}

// Get current prices (latest available data)
export function calculateCurrentPrices(data: CropPriceData[]): CurrentPrice[] {
  const prices: CurrentPrice[] = [];

  for (const cropData of data) {
    // Get the latest year with data
    const latestYearData = cropData.yearlyData[cropData.yearlyData.length - 1];
    if (!latestYearData) continue;

    // Find the latest month with data
    let latestPrice: number | null = null;
    let latestMonthIndex = -1;

    for (let i = latestYearData.monthly.length - 1; i >= 0; i--) {
      if (latestYearData.monthly[i] !== null) {
        latestPrice = latestYearData.monthly[i];
        latestMonthIndex = i;
        break;
      }
    }

    if (latestPrice === null) continue;

    // Find previous month price
    let previousPrice: number | null = null;

    if (latestMonthIndex > 0) {
      // Look in same year for previous month
      for (let i = latestMonthIndex - 1; i >= 0; i--) {
        if (latestYearData.monthly[i] !== null) {
          previousPrice = latestYearData.monthly[i];
          break;
        }
      }
    }

    if (previousPrice === null && cropData.yearlyData.length > 1) {
      // Look in previous year
      const prevYearData = cropData.yearlyData[cropData.yearlyData.length - 2];
      for (let i = prevYearData.monthly.length - 1; i >= 0; i--) {
        if (prevYearData.monthly[i] !== null) {
          previousPrice = prevYearData.monthly[i];
          break;
        }
      }
    }

    // Calculate change percentage
    let change = 0;
    if (previousPrice !== null && previousPrice !== 0) {
      change = ((latestPrice - previousPrice) / previousPrice) * 100;
    }

    prices.push({
      name: cropData.crop,
      category: cropData.category,
      price: latestPrice,
      unit: cropData.unit,
      change,
      previousPrice,
    });
  }

  return prices;
}

// Month names in Thai
export const MONTH_NAMES = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
export const MONTH_NAMES_FULL = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];

// Get latest update info
export function getLatestUpdateInfo(data: CropPriceData[]): { year: number; month: string; monthIndex: number } | null {
  let latestYear = 0;
  let latestMonth = -1;

  for (const cropData of data) {
    const yearData = cropData.yearlyData[cropData.yearlyData.length - 1];
    if (!yearData) continue;

    for (let i = yearData.monthly.length - 1; i >= 0; i--) {
      if (yearData.monthly[i] !== null) {
        if (yearData.year > latestYear || (yearData.year === latestYear && i > latestMonth)) {
          latestYear = yearData.year;
          latestMonth = i;
        }
        break;
      }
    }
  }

  if (latestMonth === -1) return null;

  return {
    year: latestYear,
    month: MONTH_NAMES[latestMonth],
    monthIndex: latestMonth,
  };
}

// Get all available years from data
export function getAvailableYears(data: CropPriceData[]): number[] {
  const yearsSet = new Set<number>();

  for (const cropData of data) {
    for (const yearData of cropData.yearlyData) {
      yearsSet.add(yearData.year);
    }
  }

  return Array.from(yearsSet).sort((a, b) => b - a); // Descending
}

// Get available months with data (for month selector)
export interface MonthOption {
  year: number;
  monthIndex: number;
  label: string;
  value: string;
}

export function getAvailableMonths(data: CropPriceData[]): MonthOption[] {
  const monthsSet = new Set<string>();
  const months: MonthOption[] = [];

  for (const cropData of data) {
    for (const yearData of cropData.yearlyData) {
      for (let i = 0; i < yearData.monthly.length; i++) {
        if (yearData.monthly[i] !== null) {
          const key = `${yearData.year}-${i}`;
          if (!monthsSet.has(key)) {
            monthsSet.add(key);
            months.push({
              year: yearData.year,
              monthIndex: i,
              label: `${MONTH_NAMES[i]} ${yearData.year}`,
              value: key,
            });
          }
        }
      }
    }
  }

  // Sort by year desc, then month desc
  months.sort((a, b) => {
    if (a.year !== b.year) return b.year - a.year;
    return b.monthIndex - a.monthIndex;
  });

  return months;
}

// Calculate prices for a specific month
export function calculatePricesForMonth(
  data: CropPriceData[],
  year: number,
  monthIndex: number
): CurrentPrice[] {
  const prices: CurrentPrice[] = [];

  for (const cropData of data) {
    // Find the year data
    const yearData = cropData.yearlyData.find(y => y.year === year);
    if (!yearData) continue;

    const price = yearData.monthly[monthIndex];
    if (price === null) continue;

    // Find previous month price
    let previousPrice: number | null = null;
    let prevYear = year;
    let prevMonth = monthIndex - 1;

    if (prevMonth < 0) {
      prevMonth = 11;
      prevYear = year - 1;
    }

    // Look for previous month in same year or previous year
    const prevYearData = cropData.yearlyData.find(y => y.year === prevYear);
    if (prevYearData && prevYearData.monthly[prevMonth] !== null) {
      previousPrice = prevYearData.monthly[prevMonth];
    } else if (monthIndex > 0 && yearData.monthly[monthIndex - 1] !== null) {
      // Fallback: look for any previous month in same year
      for (let i = monthIndex - 1; i >= 0; i--) {
        if (yearData.monthly[i] !== null) {
          previousPrice = yearData.monthly[i];
          break;
        }
      }
    }

    // Calculate change percentage
    let change = 0;
    if (previousPrice !== null && previousPrice !== 0) {
      change = ((price - previousPrice) / previousPrice) * 100;
    }

    prices.push({
      name: cropData.crop,
      category: cropData.category,
      price,
      unit: cropData.unit,
      change,
      previousPrice,
    });
  }

  return prices;
}

// Heat Map data structure
export interface HeatMapCell {
  price: number | null;
  change: number | null; // % change from previous month
  previousPrice: number | null;
}

export interface HeatMapRow {
  crop: string;
  category: string;
  unit: string;
  months: HeatMapCell[];
}

// Calculate heat map data for a specific year
export function calculateHeatMapData(data: CropPriceData[], year: number): HeatMapRow[] {
  const rows: HeatMapRow[] = [];

  for (const cropData of data) {
    const yearData = cropData.yearlyData.find(y => y.year === year);
    const prevYearData = cropData.yearlyData.find(y => y.year === year - 1);

    const months: HeatMapCell[] = [];

    for (let monthIndex = 0; monthIndex < 12; monthIndex++) {
      const price = yearData?.monthly[monthIndex] ?? null;

      // Calculate previous price (previous month)
      let previousPrice: number | null = null;
      if (monthIndex > 0) {
        previousPrice = yearData?.monthly[monthIndex - 1] ?? null;
      } else {
        // January - look at December of previous year
        previousPrice = prevYearData?.monthly[11] ?? null;
      }

      // Calculate change
      let change: number | null = null;
      if (price !== null && previousPrice !== null && previousPrice !== 0) {
        change = ((price - previousPrice) / previousPrice) * 100;
      }

      months.push({ price, change, previousPrice });
    }

    rows.push({
      crop: cropData.crop,
      category: cropData.category,
      unit: cropData.unit,
      months,
    });
  }

  return rows;
}

// Get unique categories from data
export function getUniqueCategories(data: CropPriceData[]): string[] {
  const categoriesSet = new Set<string>();
  for (const cropData of data) {
    categoriesSet.add(cropData.category);
  }
  return ['ทั้งหมด', ...Array.from(categoriesSet).sort()];
}

export const categories = ['ทั้งหมด', 'ข้าว', 'ข้าวโพด', 'มันสำปะหลัง', 'อ้อย', 'ผลไม้', 'ยางพารา', 'ปาล์ม', 'อื่นๆ'];
