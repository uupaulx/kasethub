// Products API service - fetches data from Google Sheets CSV
import { Bug, Leaf, Shield, Sprout, Beaker, type LucideIcon } from "lucide-react";

const CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRcro3zkykwJT171b9RwV1IZ6fMAeoN17UYoLBX9It5fvh4p6r5YgoQAHrwrbzj13CakPPhk-p1nQSo/pub?gid=1047570003&single=true&output=csv';

export type ProductCategory = "กำจัดวัชพืช" | "กำจัดแมลง" | "ป้องกันโรค" | "ปุ๋ยและสารบำรุง" | "อื่นๆ";

export interface Product {
  name: string;
  commonName: string;
  category: ProductCategory;
  crop: string;
  properties: string;
  benefits: string;
  usage: string;
}

// Category icons mapping
export const categoryIcons: Record<ProductCategory, LucideIcon> = {
  "กำจัดวัชพืช": Leaf,
  "กำจัดแมลง": Bug,
  "ป้องกันโรค": Shield,
  "ปุ๋ยและสารบำรุง": Sprout,
  "อื่นๆ": Beaker,
};

// Valid categories from CSV (already in Thai)
const validCategories: ProductCategory[] = ["กำจัดวัชพืช", "กำจัดแมลง", "ป้องกันโรค", "ปุ๋ยและสารบำรุง"];

// Map category from CSV to ProductCategory type
function mapCategory(category: string): ProductCategory {
  const trimmed = category.trim();

  // Check if it's a valid category
  if (validCategories.includes(trimmed as ProductCategory)) {
    return trimmed as ProductCategory;
  }

  return "อื่นๆ";
}

// Parse CSV text to products array
// CSV columns: พืช, ชื่อสินค้า, ชื่อสามัญ, คุณสมบัติ, ประโยชน์, อัตราใช้, ประเภท
function parseCSV(csvText: string): Product[] {
  const lines = csvText.trim().split('\n');
  const products: Product[] = [];

  // Skip header row
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];

    // Parse CSV line handling potential commas in values
    const values = parseCSVLine(line);

    if (values.length < 7) continue;

    // Correct column order: พืช, ชื่อสินค้า, ชื่อสามัญ, คุณสมบัติ, ประโยชน์, อัตราใช้, ประเภท
    const [crop, name, commonName, properties, benefits, usage, categoryRaw] = values;

    if (!name || !crop) continue;

    // Category is already in Thai from CSV
    const category = mapCategory(categoryRaw);

    products.push({
      name: name.trim(),
      commonName: commonName.trim(),
      category,
      crop: crop.trim(),
      properties: properties.trim(),
      benefits: benefits.trim(),
      usage: usage.trim(),
    });
  }

  return products;
}

// Parse a single CSV line handling quoted values
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current);
  return result;
}

// Fetch and parse CSV data
export async function fetchProductsData(): Promise<Product[]> {
  const response = await fetch(CSV_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch products data: ${response.statusText}`);
  }

  const csvText = await response.text();
  return parseCSV(csvText);
}

// Get unique crops from products
export function getUniqueCrops(products: Product[]): string[] {
  const crops = new Set<string>();
  products.forEach(p => crops.add(p.crop));
  return ['ทุกชนิด', ...Array.from(crops).sort()];
}

// Get unique categories from products
export function getUniqueCategories(products: Product[]): string[] {
  const categories = new Set<ProductCategory>();
  products.forEach(p => categories.add(p.category));
  return ['ทั้งหมด', ...Array.from(categories)];
}

// Default categories for filter (removed อื่นๆ)
export const defaultCategories = ["ทั้งหมด", "กำจัดวัชพืช", "กำจัดแมลง", "ป้องกันโรค", "ปุ๋ยและสารบำรุง"];
