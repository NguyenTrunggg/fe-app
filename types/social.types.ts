/**
 * Social Types - Đồng bộ với Backend DTO
 * UC4: Công thức yêu thích, Đánh giá, Chia sẻ
 */

// ==================== FAVORITE TYPES ====================

export interface FavoriteRecipeCategory {
  id?: string | null;
  name?: string | null;
  slug?: string | null;
}

export interface FavoriteRecipeSummary {
  id: string;
  title: string;
  slug: string;
  image?: string | null;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  totalTime: number;
  averageRating: number;
  totalRatings: number;
  totalFavorites: number;
  totalShares: number;
  createdAt: string;
  category?: FavoriteRecipeCategory | null;
}

export interface FavoriteListItem {
  id: string;
  recipeId: string;
  favoritedAt: string;
  recipe: FavoriteRecipeSummary;
}

export interface AddFavoriteRequest {
  recipeId: string;
}

export interface FavoriteListParams {
  page?: number;
  limit?: number;
  categoryId?: string;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  search?: string;
  sortBy?: 'recent' | 'name' | 'rating' | 'time';
}

export interface FavoriteListResponse {
  items: FavoriteListItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  summary?: {
    totalFavorites: number;
  };
}

export interface FavoriteStatus {
  recipeId: string;
  isFavorite: boolean;
  favoritedAt?: string | null;
}

export interface BatchCheckFavoriteRequest {
  recipeIds: string[];
}

export interface BatchFavoriteStatus {
  [recipeId: string]: {
    isFavorite: boolean;
    favoritedAt?: string | null;
  };
}

// ==================== REVIEW TYPES ====================

export interface ReviewAuthor {
  id: string;
  fullName: string;
  avatar?: string | null;
}

export interface Review {
  id: string;
  recipeId: string;
  rating: number;
  comment?: string | null;
  tags?: string[];
  imageUrl?: string | null;
  createdAt: string;
  updatedAt: string;
  author: ReviewAuthor;
}

export interface ReviewOverview {
  recipeId: string;
  averageRating: number;
  totalReviews: number;
  distribution: Record<number, number>;
}

export interface SubmitReviewRequest {
  recipeId: string;
  rating: number;
  comment?: string;
  tags?: string[];
  imageUrl?: string;
}

export interface GetReviewsParams {
  page?: number;
  limit?: number;
  rating?: number;
  sortBy?: 'recent' | 'oldest' | 'helpful' | 'highest';
  search?: string;
}

export interface ReviewListResponse {
  items: Review[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ==================== SHARE TYPES ====================

export type ShareChannel =
  | 'FACEBOOK'
  | 'INSTAGRAM'
  | 'TWITTER'
  | 'PINTEREST'
  | 'WHATSAPP'
  | 'TELEGRAM'
  | 'EMAIL'
  | 'GMAIL'
  | 'COPY_LINK'
  | 'QR'
  | 'PRINT';

export interface ShareRecipeRequest {
  recipeId: string;
  channel: ShareChannel;
  message?: string;
}

export interface SharePayload {
  recipeId: string;
  channel: ShareChannel;
  shareUrl: string;
  title: string;
  description?: string | null;
  image?: string | null;
  message?: string;
  deepLink?: string;
  clipboardText?: string;
  qrCodePayload?: string;
}

