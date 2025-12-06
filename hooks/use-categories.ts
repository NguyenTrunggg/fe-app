import { useQuery } from '@tanstack/react-query';
import { catalogService } from '@/services/catalog.service';
import type { Category } from '@/types/catalog.types';

/**
 * Hook to fetch all categories
 */
export const useCategories = () => {
  return useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: () => catalogService.getCategories(),
    staleTime: 1000 * 60 * 60, // 1 hour - categories don't change often
  });
};


