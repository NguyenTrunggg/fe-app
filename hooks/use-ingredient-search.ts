/**
 * Hook for UC2.1: Tìm kiếm theo nguyên liệu
 */

import { useCallback, useState } from 'react';
import { searchService } from '@/services/search.service';
import {
  IngredientSearchFilters,
  PopularIngredient,
  SearchByIngredientsResponse,
  SearchQuickFilter,
} from '@/types/search.types';
import { RecipeItem } from '@/types/recipe.types';

interface UseIngredientSearchState {
  // Input state
  selectedIngredients: string[];
  query: string;
  
  // Results
  results: RecipeItem[];
  summary: SearchByIngredientsResponse['summary'] | null;
  sessionId: string | null;
  suggestions: string[];
  
  // Popular ingredients
  popularIngredients: PopularIngredient[];
  
  // UI state
  isSearching: boolean;
  isLoadingPopular: boolean;
  hasSearched: boolean;
  error: string | null;
}

interface UseIngredientSearchReturn extends UseIngredientSearchState {
  // Actions
  setQuery: (query: string) => void;
  addIngredient: (ingredient: string) => void;
  removeIngredient: (ingredient: string) => void;
  clearIngredients: () => void;
  search: (filters?: IngredientSearchFilters, quickFilter?: SearchQuickFilter) => Promise<void>;
  loadPopularIngredients: () => Promise<void>;
  reset: () => void;
}

const initialState: UseIngredientSearchState = {
  selectedIngredients: [],
  query: '',
  results: [],
  summary: null,
  sessionId: null,
  suggestions: [],
  popularIngredients: [],
  isSearching: false,
  isLoadingPopular: false,
  hasSearched: false,
  error: null,
};

export const useIngredientSearch = (): UseIngredientSearchReturn => {
  const [state, setState] = useState<UseIngredientSearchState>(initialState);

  const setQuery = useCallback((query: string) => {
    setState((prev) => ({ ...prev, query }));
  }, []);

  const addIngredient = useCallback((ingredient: string) => {
    if (!ingredient) return;
    const trimmed = ingredient.trim();
    if (!trimmed) return;
    
    setState((prev) => {
      // Không thêm nếu đã tồn tại
      if (prev.selectedIngredients.includes(trimmed)) return prev;
      
      return {
        ...prev,
        selectedIngredients: [...prev.selectedIngredients, trimmed],
        query: '', // Clear input sau khi thêm
      };
    });
  }, []);

  const removeIngredient = useCallback((ingredient: string) => {
    setState((prev) => ({
      ...prev,
      selectedIngredients: prev.selectedIngredients.filter((i) => i !== ingredient),
    }));
  }, []);

  const clearIngredients = useCallback(() => {
    setState((prev) => ({
      ...prev,
      selectedIngredients: [],
      results: [],
      summary: null,
      hasSearched: false,
    }));
  }, []);

  const search = useCallback(
    async (filters?: IngredientSearchFilters, quickFilter?: SearchQuickFilter) => {
      if (state.selectedIngredients.length === 0) {
        setState((prev) => ({
          ...prev,
          error: 'Vui lòng chọn ít nhất một nguyên liệu',
        }));
        return;
      }

      setState((prev) => ({
        ...prev,
        isSearching: true,
        error: null,
      }));

      try {
        const response = await searchService.searchByIngredients({
          ingredients: state.selectedIngredients,
          filters,
          quickFilter,
          pagination: { page: 1, limit: 20 },
        });

        setState((prev) => ({
          ...prev,
          results: response?.results ?? [],
          summary: response?.summary ?? null,
          sessionId: response?.sessionId ?? null,
          suggestions: response?.suggestions ?? [],
          isSearching: false,
          hasSearched: true,
        }));
      } catch (err) {
        setState((prev) => ({
          ...prev,
          isSearching: false,
          hasSearched: true,
          results: [],
          error: 'Đã xảy ra lỗi khi tìm kiếm. Vui lòng thử lại.',
        }));
      }
    },
    [state.selectedIngredients]
  );

  const loadPopularIngredients = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoadingPopular: true }));

    try {
      const ingredients = await searchService.getPopularIngredients(15);
      console.log('[useIngredientSearch] Popular ingredients loaded:', ingredients?.length ?? 0);
      setState((prev) => ({
        ...prev,
        popularIngredients: ingredients ?? [],
        isLoadingPopular: false,
      }));
    } catch (err) {
      console.error('[useIngredientSearch] Error loading popular ingredients:', err);
      setState((prev) => ({ 
        ...prev, 
        isLoadingPopular: false,
        popularIngredients: [],
      }));
    }
  }, []);

  const reset = useCallback(() => {
    setState(initialState);
  }, []);

  return {
    ...state,
    setQuery,
    addIngredient,
    removeIngredient,
    clearIngredients,
    search,
    loadPopularIngredients,
    reset,
  };
};

