import { apiClient } from './api';
import type {
  AddFavoriteRequest,
  FavoriteListParams,
  FavoriteListResponse,
  FavoriteStatus,
  BatchCheckFavoriteRequest,
  BatchFavoriteStatus,
  SubmitReviewRequest,
  GetReviewsParams,
  ReviewListResponse,
  ReviewOverview,
  Review,
  ShareRecipeRequest,
  SharePayload,
} from '@/types/social.types';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

interface PaginatedApiResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  meta: {
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
    summary?: Record<string, unknown>;
  };
}

/**
 * Social Service
 * Handles favorites, reviews, and sharing API calls
 * UC4: Công thức yêu thích, Đánh giá, Chia sẻ
 */
export const socialService = {
  // ==================== FAVORITES ====================

  /**
   * Add recipe to favorites
   * POST /api/v1/social/favorites
   * UC4.1 - Thêm công thức vào yêu thích
   */
  addFavorite: async (data: AddFavoriteRequest): Promise<FavoriteListResponse['items'][0]> => {
    const response = await apiClient.post<ApiResponse<FavoriteListResponse['items'][0]>>(
      '/social/favorites',
      data
    );
    return response.data.data;
  },

  /**
   * Remove recipe from favorites
   * DELETE /api/v1/social/favorites/:recipeId
   * UC4.2 - Gỡ công thức khỏi yêu thích
   */
  removeFavorite: async (recipeId: string): Promise<void> => {
    await apiClient.delete(`/social/favorites/${recipeId}`);
  },

  /**
   * Get user's favorite recipes
   * GET /api/v1/social/favorites
   * UC4.3 - Xem danh sách công thức yêu thích
   */
  getFavorites: async (params?: FavoriteListParams): Promise<FavoriteListResponse> => {
    const response = await apiClient.get<PaginatedApiResponse<FavoriteListResponse['items'][0]>>(
      '/social/favorites',
      { params }
    );
    return {
      items: response.data.data,
      pagination: response.data.meta.pagination,
      summary: response.data.meta.summary as FavoriteListResponse['summary'],
    };
  },

  /**
   * Check if recipe is in user's favorites
   * GET /api/v1/social/favorites/:recipeId/check
   * UC4.1 - Kiểm tra trạng thái yêu thích
   */
  checkFavorite: async (recipeId: string): Promise<FavoriteStatus> => {
    const response = await apiClient.get<ApiResponse<FavoriteStatus>>(
      `/social/favorites/${recipeId}/check`
    );
    return response.data.data;
  },

  /**
   * Batch check favorite status for multiple recipes
   * POST /api/v1/social/favorites/batch-check
   * UC4.1 - Kiểm tra trạng thái yêu thích cho nhiều công thức
   */
  batchCheckFavorites: async (data: BatchCheckFavoriteRequest): Promise<BatchFavoriteStatus> => {
    const response = await apiClient.post<ApiResponse<BatchFavoriteStatus>>(
      '/social/favorites/batch-check',
      data
    );
    return response.data.data;
  },

  // ==================== REVIEWS ====================

  /**
   * Submit review for a recipe
   * POST /api/v1/social/reviews
   * UC4.4 - Gửi đánh giá và bình luận
   */
  submitReview: async (data: SubmitReviewRequest): Promise<Review> => {
    const response = await apiClient.post<ApiResponse<Review>>('/social/reviews', data);
    return response.data.data;
  },

  /**
   * Get reviews for a recipe
   * GET /api/v1/social/reviews/:recipeId
   * UC4.5 - Xem đánh giá và bình luận
   */
  getReviews: async (recipeId: string, params?: GetReviewsParams): Promise<ReviewListResponse> => {
    const response = await apiClient.get<PaginatedApiResponse<Review>>(
      `/social/reviews/${recipeId}`,
      { params }
    );
    return {
      items: response.data.data,
      pagination: response.data.meta.pagination,
    };
  },

  /**
   * Get review overview (statistics) for a recipe
   * GET /api/v1/social/reviews/:recipeId/overview
   */
  getReviewOverview: async (recipeId: string): Promise<ReviewOverview> => {
    const response = await apiClient.get<ApiResponse<ReviewOverview>>(
      `/social/reviews/${recipeId}/overview`
    );
    return response.data.data;
  },

  // ==================== SHARE ====================

  /**
   * Share recipe
   * POST /api/v1/social/share
   * UC4.6 - Chia sẻ công thức
   */
  shareRecipe: async (data: ShareRecipeRequest): Promise<SharePayload> => {
    const response = await apiClient.post<ApiResponse<SharePayload>>('/social/share', data);
    return response.data.data;
  },
};

