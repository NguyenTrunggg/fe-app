/**
 * Search Service - API calls for UC2 Search Features
 */

import { apiClient } from './api';
import {
  AiGenerateRecipeRequest,
  AiGenerationProgressEvent,
  AiRecipeResponse,
  AutocompleteResponse,
  AutocompleteSuggestion,
  PopularIngredient,
  PopularSearch,
  SavedSearch,
  SaveSearchRequest,
  SearchByIngredientsRequest,
  SearchByIngredientsResponse,
  SearchByNameRequest,
  SearchByNameResponse,
  SearchHistoryItem,
} from '@/types/search.types';

const SEARCH_BASE = '/recipes/search';

/**
 * API Response wrapper from backend successResponse
 */
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

/**
 * UC2.1: Tìm kiếm theo nguyên liệu
 */
export const searchByIngredients = async (
  params: SearchByIngredientsRequest
): Promise<SearchByIngredientsResponse> => {
  const { data } = await apiClient.post<ApiResponse<SearchByIngredientsResponse>>(
    `${SEARCH_BASE}/by-ingredients`,
    params
  );
  return data.data;
};

/**
 * UC2.2: Tìm kiếm theo tên món ăn
 */
export const searchByName = async (
  params: SearchByNameRequest
): Promise<SearchByNameResponse> => {
  const { data } = await apiClient.post<ApiResponse<SearchByNameResponse>>(
    `${SEARCH_BASE}/by-name`,
    params
  );
  return data.data;
};

/**
 * Autocomplete: Gợi ý khi gõ
 */
export const getAutocompleteSuggestions = async (
  query: string,
  limit = 8
): Promise<AutocompleteResponse> => {
  const { data } = await apiClient.get<ApiResponse<{ suggestions: AutocompleteSuggestion[] }>>(
    `${SEARCH_BASE}/autocomplete`,
    { params: { keyword: query, limit } }
  );
  return { suggestions: data.data?.suggestions ?? [] };
};

/**
 * Lấy danh sách nguyên liệu phổ biến
 * Backend trả về string[], FE map thành PopularIngredient[]
 */
export const getPopularIngredients = async (
  limit = 10
): Promise<PopularIngredient[]> => {
  console.log('[SearchService] Fetching popular ingredients...');
  const { data } = await apiClient.get<ApiResponse<{ ingredients: string[] }>>(
    `${SEARCH_BASE}/popular-ingredients`,
    { params: { limit } }
  );
  console.log('[SearchService] Popular ingredients response:', data);
  const ingredientNames = data.data?.ingredients ?? [];
  // Map string[] to PopularIngredient[]
  const result = ingredientNames.map((name, index) => ({
    id: `ingredient-${index}`,
    name,
  }));
  console.log('[SearchService] Mapped ingredients:', result);
  return result;
};

/**
 * Lấy danh sách từ khóa tìm kiếm phổ biến
 * Backend trả về string[], FE map thành PopularSearch[]
 */
export const getPopularSearches = async (
  limit = 10
): Promise<PopularSearch[]> => {
  console.log('[SearchService] Fetching popular searches...');
  const { data } = await apiClient.get<ApiResponse<{ searches: string[] }>>(
    `${SEARCH_BASE}/popular`,
    { params: { limit } }
  );
  console.log('[SearchService] Popular searches response:', data);
  const searchQueries = data.data?.searches ?? [];
  // Map string[] to PopularSearch[]
  const result = searchQueries.map((keyword, index) => ({
    keyword,
    trending: index < 3, // Top 3 là trending
  }));
  console.log('[SearchService] Mapped searches:', result);
  return result;
};

/**
 * Lấy lịch sử tìm kiếm của user
 */
export const getSearchHistory = async (
  limit = 20
): Promise<SearchHistoryItem[]> => {
  try {
    const { data } = await apiClient.get<ApiResponse<{ queries: SearchHistoryItem[] }>>(
      `${SEARCH_BASE}/history`,
      { params: { limit } }
    );
    return data.data?.queries ?? [];
  } catch {
    // Silent fail for history (might not be logged in)
    return [];
  }
};

/**
 * Lưu kết quả tìm kiếm (UC2.1)
 */
export const saveSearch = async (
  params: SaveSearchRequest
): Promise<SavedSearch> => {
  const { data } = await apiClient.post<ApiResponse<SavedSearch>>(
    `${SEARCH_BASE}/saved`,
    params
  );
  return data.data;
};

/**
 * Lấy danh sách tìm kiếm đã lưu
 */
export const getSavedSearches = async (): Promise<SavedSearch[]> => {
  const { data } = await apiClient.get<ApiResponse<{ searches: SavedSearch[] }>>(
    `${SEARCH_BASE}/saved`
  );
  return data.data?.searches ?? [];
};

/**
 * Xóa tìm kiếm đã lưu
 */
export const deleteSavedSearch = async (id: string): Promise<void> => {
  await apiClient.delete(`${SEARCH_BASE}/saved/${id}`);
};

/**
 * UC2.3: Generate recipe using AI (non-streaming)
 */
export const generateAiRecipe = async (
  params: AiGenerateRecipeRequest
): Promise<AiRecipeResponse> => {
  const { data } = await apiClient.post<ApiResponse<AiRecipeResponse>>(
    '/recipes/ai/generate',
    params
  );
  return data.data;
};

/**
 * UC2.3: Generate recipe using AI with streaming progress (SSE)
 * NOTE: React Native has limited support for ReadableStream/SSE.
 * This function may not work on all React Native platforms.
 * Use with caution and have fallback to non-streaming version.
 * 
 * Returns an async generator that yields progress events
 */
export async function* generateAiRecipeStream(
  params: AiGenerateRecipeRequest
): AsyncGenerator<AiGenerationProgressEvent, void, unknown> {
  const baseURL = apiClient.defaults.baseURL || 'http://192.168.1.63:3100/api/v1';
  
  try {
    const response = await fetch(`${baseURL}/recipes/ai/generate/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(await getAuthHeaders()),
      },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      throw new Error(`AI generation failed: ${response.statusText}`);
    }

    // Check if ReadableStream is supported
    if (!response.body || typeof response.body.getReader !== 'function') {
      console.warn('[generateAiRecipeStream] ReadableStream not supported, falling back to non-streaming');
      throw new Error('Streaming not supported on this platform');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let buffer = '';

    try {
      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep incomplete line in buffer

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const event: AiGenerationProgressEvent = JSON.parse(line.slice(6));
              yield event;

              // Stop on done, complete, or error
              if (event.type === 'done' || event.type === 'complete' || event.type === 'error') {
                return;
              }
            } catch (e) {
              console.error('[generateAiRecipeStream] Failed to parse event:', line, e);
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  } catch (error) {
    // If streaming fails, throw error so caller can fallback
    console.error('[generateAiRecipeStream] Streaming failed:', error);
    throw error;
  }
}

/**
 * Helper to get auth headers for fetch
 */
async function getAuthHeaders(): Promise<Record<string, string>> {
  const { authStorage } = await import('@/utils/auth-storage');
  const token = await authStorage.getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * UC2.3: Get AI recipe by session ID
 */
export const getAiRecipeBySessionId = async (
  sessionId: string
): Promise<AiRecipeResponse> => {
  const { data } = await apiClient.get<ApiResponse<AiRecipeResponse>>(
    `/recipes/ai/session/${sessionId}`
  );
  return data.data;
};

export const searchService = {
  searchByIngredients,
  searchByName,
  getAutocompleteSuggestions,
  getPopularIngredients,
  getPopularSearches,
  getSearchHistory,
  saveSearch,
  getSavedSearches,
  deleteSavedSearch,
  generateAiRecipe,
  generateAiRecipeStream,
  getAiRecipeBySessionId,
};

