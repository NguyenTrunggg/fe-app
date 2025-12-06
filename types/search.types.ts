/**
 * Search Types - Đồng bộ với Backend DTO (UC2)
 */

import { RecipeItem } from './recipe.types';

// ============ Common Types ============

export type DifficultyLevel = 'EASY' | 'MEDIUM' | 'HARD';

export type TimeBucketFilter = 'UNDER_15' | 'FROM_15_TO_30' | 'FROM_30_TO_60' | 'OVER_60';

export type ServingsBucketFilter = 'ONE_TWO' | 'THREE_FOUR' | 'FIVE_SIX' | 'OVER_SIX';

export type SearchQuickFilter = 'FAST' | 'EASY' | 'POPULAR' | 'TRENDING' | 'TOP_RATED';

export interface SearchPagination {
  page?: number;
  limit?: number;
}

export interface BaseSearchFilters {
  categoryIds?: string[];
  difficulties?: DifficultyLevel[];
  timeBucket?: TimeBucketFilter;
  servingsBucket?: ServingsBucketFilter;
  minRating?: number;
  includeIngredients?: string[];
  excludeIngredients?: string[];
  creatorType?: 'SYSTEM' | 'USER';
}

// ============ Search Meta ============

export interface SearchMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  durationMs: number;
  cacheHit: boolean;
  hasTooManyResults?: boolean;
}

// ============ UC2.1: Search by Ingredients ============

export interface IngredientSearchFilters extends BaseSearchFilters {
  prioritizePantry?: boolean;
  maxMissingIngredients?: number;
}

export interface SearchByIngredientsRequest {
  ingredients: string[];
  filters?: IngredientSearchFilters;
  pagination?: SearchPagination;
  quickFilter?: SearchQuickFilter;
  source?: 'MANUAL' | 'PANTRY';
}

export interface IngredientSearchSummary {
  totalResults: number;
  priorityBuckets: Record<string, number>;
  suggestAi: boolean;
  warnings?: string[];
}

export interface SearchByIngredientsResponse {
  sessionId: string;
  results: RecipeItem[];
  summary: IngredientSearchSummary;
  suggestions?: string[];
  meta: SearchMeta;
}

// ============ UC2.2: Search by Name ============

export interface SearchByNameRequest {
  keyword: string;
  filters?: BaseSearchFilters;
  pagination?: SearchPagination;
  quickFilter?: SearchQuickFilter;
  includeHistory?: boolean;
}

export interface SearchByNameResponse {
  sessionId: string;
  results: RecipeItem[];
  relatedKeywords?: string[];
  historySaved?: boolean;
  meta: SearchMeta;
}

// ============ Autocomplete ============

export interface AutocompleteRequest {
  query: string;
  limit?: number;
}

export interface AutocompleteSuggestion {
  id: string;
  text: string;
  type: 'recipe' | 'ingredient' | 'category';
  metadata?: {
    recipeId?: string;
    image?: string;
    category?: string;
  };
}

export interface AutocompleteResponse {
  suggestions: AutocompleteSuggestion[];
}

// ============ Popular Items ============

/**
 * Backend trả về string[] cho popular ingredients
 * FE map thành object để dễ render
 */
export interface PopularIngredient {
  id: string;
  name: string;
}

/**
 * Backend trả về string[] cho popular searches
 * FE map thành object để dễ render
 */
export interface PopularSearch {
  keyword: string;
  trending?: boolean;
}

// ============ Search History ============

export interface SearchHistoryItem {
  id: string;
  keyword: string;
  searchedAt: string;
  resultCount: number;
}

// ============ Saved Searches (UC2.1) ============

export interface SavedSearch {
  id: string;
  name?: string;
  ingredients: string[];
  filters?: BaseSearchFilters;
  resultCount: number;
  savedAt: string;
}

export interface SaveSearchRequest {
  name?: string;
  ingredients: string[];
  filters?: BaseSearchFilters;
}

// ============ UI State Types ============

export type SearchTab = 'ingredients' | 'name';

export interface SearchState {
  activeTab: SearchTab;
  ingredientQuery: string;
  nameQuery: string;
  selectedIngredients: string[];
  isSearching: boolean;
  hasSearched: boolean;
}

// ============ UC2.3: AI Recipe Generation ============

export type DietaryPreference = 'VEGAN' | 'VEGETARIAN' | 'LOW_CARB' | 'GLUTEN_FREE' | 'NONE';

export interface AiGenerateRecipeOptions {
  difficulty?: DifficultyLevel;
  servings?: number;
  dietaryPreference?: DietaryPreference;
  cuisine?: string;
  notes?: string;
}

export interface AiGenerateRecipeRequest {
  ingredients: string[];
  options?: AiGenerateRecipeOptions;
  sessionRef?: string;
  /**
   * Hard business rule from UCS02-3:
   * AI chỉ được kích hoạt sau khi người dùng đã tìm kiếm theo nguyên liệu và không có kết quả.
   * FE phải truyền true nếu thỏa điều kiện trên.
   */
  fromEmptyIngredientSearch: boolean;
}

export interface AiRecipeIngredient {
  name: string;
  amount: string;
  unit: string;
}

export interface AiRecipeStep {
  order: number;
  description: string;
}

export interface AiRecipe {
  title: string;
  description: string;
  ingredients: AiRecipeIngredient[];
  steps: AiRecipeStep[];
  cookingTime: number;
  servings: number;
  difficulty?: DifficultyLevel;
  dietaryPreference?: string;
}

export interface AiRecipeResponse {
  sessionId: string;
  recipe: AiRecipe;
  warnings?: string[];
}

/**
 * Stream data format từ BE (có thể có instructions thay vì steps)
 */
interface StreamRecipeData {
  recipe: {
    title: string;
    description: string;
    ingredients: AiRecipeIngredient[];
    instructions?: string[]; // Stream format: array of strings
    steps?: AiRecipeStep[]; // Normal format: array of objects
    cookingTime: number;
    servings: number;
    difficulty?: DifficultyLevel;
    dietaryPreference?: string;
  };
}

/**
 * Progress event từ SSE stream
 */
export interface AiGenerationProgressEvent {
  type: 'connected' | 'progress' | 'error' | 'done' | 'complete';
  stage?: 'validating' | 'generating' | 'parsing' | 'complete' | 'error';
  progress?: number;
  message?: string;
  data?: AiRecipeResponse | { recipe: StreamRecipeData['recipe']; sessionId?: string; warnings?: string[] };
  error?: string;
}

