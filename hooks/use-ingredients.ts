import { useQuery } from '@tanstack/react-query';
import { catalogService } from '@/services/catalog.service';
import type { Ingredient, GetIngredientsParams } from '@/types/catalog.types';

/**
 * Hook to fetch ingredients with optional search and filter
 */
export const useIngredients = (params?: GetIngredientsParams) => {
  return useQuery<Ingredient[]>({
    queryKey: ['ingredients', params],
    queryFn: () => catalogService.getIngredients(params),
    staleTime: 1000 * 60 * 5, // 5 minutes
    enabled: true,
  });
};


