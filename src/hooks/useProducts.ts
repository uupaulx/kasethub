import { useQuery } from '@tanstack/react-query';
import {
  fetchProductsData,
  getUniqueCrops,
  getUniqueCategories,
  defaultCategories,
  categoryIcons,
} from '@/services/productsApi';
import type { Product, ProductCategory } from '@/services/productsApi';

interface UseProductsOptions {
  enabled?: boolean;
  refetchInterval?: number;
}

interface ProductsData {
  products: Product[];
  crops: string[];
  categories: string[];
}

export const useProducts = (options: UseProductsOptions = {}) => {
  const { enabled = true, refetchInterval = 60 * 60 * 1000 } = options; // 1 hour default

  return useQuery<ProductsData, Error>({
    queryKey: ['products'],
    queryFn: async () => {
      const products = await fetchProductsData();
      const crops = getUniqueCrops(products);
      const categories = getUniqueCategories(products);

      return {
        products,
        crops,
        categories,
      };
    },
    enabled,
    refetchInterval,
    staleTime: 30 * 60 * 1000, // 30 minutes
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};

export { defaultCategories, categoryIcons };
export type { Product, ProductCategory, ProductsData };
