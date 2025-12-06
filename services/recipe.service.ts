import { apiClient } from './api';
import type {
  RecipeListResponse,
  GetRecipesParams,
  RecipeDetail,
  CreateRecipeRequest,
  SaveDraftRequest,
} from '@/types/recipe.types';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

/**
 * Recipe Service
 * Handles recipe-related API calls
 */
export const recipeService = {
  /**
   * Get public recipes list
   * GET /api/v1/recipes
   */
  getRecipes: async (params?: GetRecipesParams): Promise<RecipeListResponse> => {
    const response = await apiClient.get<ApiResponse<RecipeListResponse>>('/recipes', {
      params,
    });
    return response.data.data;
  },

  /**
   * Get recipe detail by ID
   * GET /api/v1/recipes/:id
   */
  getRecipeById: async (id: string): Promise<RecipeDetail> => {
    const response = await apiClient.get<ApiResponse<RecipeDetail>>(`/recipes/${id}`);
    return response.data.data;
  },

  /**
   * Get popular ingredients
   * GET /api/v1/recipes/search/popular-ingredients
   */
  getPopularIngredients: async (limit = 20) => {
    const response = await apiClient.get<ApiResponse<{ ingredients: Array<{ id: string; name: string; count: number }> }>>(
      '/recipes/search/popular-ingredients',
      { params: { limit } }
    );
    return response.data.data.ingredients;
  },

  /**
   * Create recipe
   * POST /api/v1/user/recipes
   * UC3.1 - Thêm công thức mới
   */
  createRecipe: async (data: CreateRecipeRequest): Promise<RecipeDetail> => {
    const response = await apiClient.post<ApiResponse<RecipeDetail>>('/user/recipes', data);
    return response.data.data;
  },

  /**
   * Save draft recipe
   * POST /api/v1/user/recipes/draft
   * UC3.1 - Lưu nháp
   */
  saveDraft: async (data: SaveDraftRequest): Promise<RecipeDetail> => {
    const response = await apiClient.post<ApiResponse<RecipeDetail>>('/user/recipes/draft', data);
    return response.data.data;
  },
};
