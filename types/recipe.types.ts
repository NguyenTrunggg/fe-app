/**
 * Recipe Types - Đồng bộ với Backend DTO
 */

export interface RecipeAuthor {
  id: string;
  fullName: string;
  avatar?: string | null;
}

export interface RecipeCategory {
  id: string;
  name: string;
  slug: string;
}

export type RecipeDifficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface RecipeIngredient {
  id: string;
  ingredientId: string;
  ingredientName: string;
  quantity: number;
  unit: string;
  notes?: string;
}

export interface RecipeStep {
  id: string;
  stepNumber: number;
  description: string;
  image?: string | null;
  duration?: number | null;
}

export interface RecipeImage {
  id: string;
  imageUrl: string;
  altText?: string | null;
  order: number;
  isPrimary: boolean;
}

export interface RecipeReview {
  id: string;
  rating: number;
  comment?: string;
  createdAt: string;
  user: RecipeAuthor;
  tags?: string[];
  imageUrl?: string | null;
}

export interface RecipeRatingsSummary {
  averageRating: number;
  totalRatings: number;
  breakdown?: Array<{
    rating: number;
    count: number;
  }>;
}

export interface RecipeItem {
  id: string;
  title: string;
  slug: string;
  description?: string;
  image?: string;
  prepTime: number;
  cookTime: number;
  totalTime: number;
  difficulty: RecipeDifficulty;
  servings: number;
  category?: RecipeCategory;
  averageRating: number;
  totalRatings: number;
  totalFavorites: number;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  createdBy?: RecipeAuthor;
  // Search metadata
  matchScore?: number;
  priority?: 1 | 2 | 3;
  matchedIngredients?: string[];
  missingIngredients?: string[];
}

export interface RecipeDetail extends RecipeItem {
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  images: RecipeImage[];
  ratingsSummary?: RecipeRatingsSummary;
  recentReviews?: RecipeReview[];
}

export interface RecipePagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface RecipeListResponse {
  items: RecipeItem[];
  pagination: RecipePagination;
}

export interface GetRecipesParams {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  difficulty?: RecipeDifficulty;
  sortBy?: 'createdAt' | 'averageRating' | 'totalFavorites' | 'viewCount';
  sortOrder?: 'asc' | 'desc';
  minRating?: number;
}

/**
 * Create Recipe Types - UC3.1
 */
export interface CreateRecipeIngredient {
  ingredientId: string;
  quantity: number;
  unit: string;
  notes?: string;
}

export interface CreateRecipeStep {
  stepNumber: number;
  description: string;
  image?: string; // Base64 or URL
  duration?: number; // minutes
}

export interface CreateRecipeRequest {
  title: string;
  description?: string;
  categoryId: string;
  prepTime: number; // minutes
  cookTime: number; // minutes
  difficulty: RecipeDifficulty;
  servings: number;
  ingredients: CreateRecipeIngredient[];
  steps: CreateRecipeStep[];
  image?: string; // Base64 or URL
}

export interface SaveDraftRequest {
  title?: string;
  description?: string;
  categoryId?: string;
  prepTime?: number;
  cookTime?: number;
  difficulty?: RecipeDifficulty;
  servings?: number;
  ingredients?: CreateRecipeIngredient[];
  steps?: CreateRecipeStep[];
  image?: string;
}

/**
 * Mapped type for Feed display
 * Transform từ API response sang UI format
 */
export interface RecipeFeedItem {
  id: string;
  author: {
    id: string;
    name: string;
    avatar: string;
    isFollowing: boolean;
  };
  title: string;
  description: string;
  image: string;
  timeAgo: string;
  likes: number;
  comments: number;
  reposts: number;
  shares: number;
  isLiked: boolean;
  // Extra metadata
  difficulty: RecipeDifficulty;
  totalTime: number;
  averageRating: number;
}
