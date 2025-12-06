import { apiClient } from './api';
import type { Category, Ingredient, GetIngredientsParams } from '@/types/catalog.types';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

/**
 * Catalog Service
 * Handles catalog-related API calls (categories and ingredients)
 */
export const catalogService = {
  /**
   * Get all active categories
   * GET /api/v1/catalog/categories
   */
  getCategories: async (): Promise<Category[]> => {
    const response = await apiClient.get<ApiResponse<Category[]>>('/catalog/categories');
    return response.data.data;
  },

  /**
   * Get all active ingredients
   * GET /api/v1/catalog/ingredients
   */
  getIngredients: async (params?: GetIngredientsParams): Promise<Ingredient[]> => {
    const response = await apiClient.get<ApiResponse<Ingredient[]>>('/catalog/ingredients', {
      params,
    });
    return response.data.data;
  },

  /**
   * Get ingredient by ID
   * GET /api/v1/catalog/ingredients/:id
   */
  getIngredientById: async (id: string): Promise<Ingredient> => {
    const response = await apiClient.get<ApiResponse<Ingredient>>(`/catalog/ingredients/${id}`);
    return response.data.data;
  },
};


