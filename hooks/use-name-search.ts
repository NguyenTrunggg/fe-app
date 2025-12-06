/**
 * Hook for UC2.2: Tìm kiếm theo tên món ăn
 */

import { useCallback, useRef, useState } from 'react';
import { searchService } from '@/services/search.service';
import {
  AutocompleteSuggestion,
  BaseSearchFilters,
  PopularSearch,
  SearchByNameResponse,
  SearchHistoryItem,
  SearchQuickFilter,
} from '@/types/search.types';
import { RecipeItem } from '@/types/recipe.types';

interface UseNameSearchState {
  // Input state
  query: string;
  
  // Results
  results: RecipeItem[];
  relatedKeywords: string[];
  sessionId: string | null;
  
  // Autocomplete
  suggestions: AutocompleteSuggestion[];
  showSuggestions: boolean;
  
  // Popular & History
  popularSearches: PopularSearch[];
  searchHistory: SearchHistoryItem[];
  
  // Meta
  meta: SearchByNameResponse['meta'] | null;
  
  // UI state
  isSearching: boolean;
  isLoadingAutocomplete: boolean;
  isLoadingPopular: boolean;
  hasSearched: boolean;
  error: string | null;
}

interface UseNameSearchReturn extends UseNameSearchState {
  // Actions
  setQuery: (query: string) => void;
  search: (filters?: BaseSearchFilters, quickFilter?: SearchQuickFilter) => Promise<void>;
  searchFromSuggestion: (suggestion: AutocompleteSuggestion) => Promise<void>;
  searchFromHistory: (historyItem: SearchHistoryItem) => Promise<void>;
  searchFromPopular: (popularItem: PopularSearch) => Promise<void>;
  loadAutocomplete: (query: string) => Promise<void>;
  loadPopularSearches: () => Promise<void>;
  loadSearchHistory: () => Promise<void>;
  hideSuggestions: () => void;
  reset: () => void;
}

const initialState: UseNameSearchState = {
  query: '',
  results: [],
  relatedKeywords: [],
  sessionId: null,
  suggestions: [],
  showSuggestions: false,
  popularSearches: [],
  searchHistory: [],
  meta: null,
  isSearching: false,
  isLoadingAutocomplete: false,
  isLoadingPopular: false,
  hasSearched: false,
  error: null,
};

export const useNameSearch = (): UseNameSearchReturn => {
  const [state, setState] = useState<UseNameSearchState>(initialState);
  const autocompleteDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setQuery = useCallback((query: string) => {
    const safeQuery = query || '';
    setState((prev) => ({ ...prev, query: safeQuery }));
    
    // Debounce autocomplete
    if (autocompleteDebounce.current) {
      clearTimeout(autocompleteDebounce.current);
    }
    
    if (safeQuery.length >= 2) {
      autocompleteDebounce.current = setTimeout(() => {
        loadAutocompleteInternal(safeQuery);
      }, 300);
    } else {
      setState((prev) => ({ ...prev, suggestions: [], showSuggestions: false }));
    }
  }, []);

  const loadAutocompleteInternal = async (query: string) => {
    setState((prev) => ({ ...prev, isLoadingAutocomplete: true }));
    
    try {
      const response = await searchService.getAutocompleteSuggestions(query);
      const suggestions = response?.suggestions ?? [];
      setState((prev) => ({
        ...prev,
        suggestions,
        showSuggestions: suggestions.length > 0,
        isLoadingAutocomplete: false,
      }));
    } catch {
      setState((prev) => ({ 
        ...prev, 
        isLoadingAutocomplete: false,
        suggestions: [],
        showSuggestions: false,
      }));
    }
  };

  const loadAutocomplete = useCallback(async (query: string) => {
    if (!query || query.length < 2) return;
    await loadAutocompleteInternal(query);
  }, []);

  const search = useCallback(
    async (filters?: BaseSearchFilters, quickFilter?: SearchQuickFilter) => {
      const trimmedQuery = (state.query || '').trim();
      
      // UC2.2: Từ khóa quá ngắn
      if (trimmedQuery.length < 3) {
        setState((prev) => ({
          ...prev,
          error: 'Từ khóa quá ngắn. Vui lòng nhập ít nhất 3 ký tự.',
        }));
        return;
      }

      setState((prev) => ({
        ...prev,
        isSearching: true,
        showSuggestions: false,
        error: null,
      }));

      try {
        const response = await searchService.searchByName({
          keyword: trimmedQuery,
          filters,
          quickFilter,
          pagination: { page: 1, limit: 20 },
          includeHistory: true,
        });

        setState((prev) => ({
          ...prev,
          results: response?.results ?? [],
          relatedKeywords: response?.relatedKeywords ?? [],
          sessionId: response?.sessionId ?? null,
          meta: response?.meta ?? null,
          isSearching: false,
          hasSearched: true,
          // UC2.2: Cảnh báo quá nhiều kết quả
          error: response?.meta?.hasTooManyResults
            ? `Tìm thấy ${response.meta.total} kết quả. Hãy thử từ khóa cụ thể hơn.`
            : null,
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
    [state.query]
  );

  const searchFromSuggestion = useCallback(
    async (suggestion: AutocompleteSuggestion) => {
      setState((prev) => ({
        ...prev,
        query: suggestion.text,
        showSuggestions: false,
        isSearching: true,
        error: null,
      }));

      try {
        const response = await searchService.searchByName({
          keyword: suggestion.text,
          pagination: { page: 1, limit: 20 },
          includeHistory: true,
        });

        setState((prev) => ({
          ...prev,
          results: response?.results ?? [],
          relatedKeywords: response?.relatedKeywords ?? [],
          sessionId: response?.sessionId ?? null,
          meta: response?.meta ?? null,
          isSearching: false,
          hasSearched: true,
        }));
      } catch {
        setState((prev) => ({
          ...prev,
          isSearching: false,
          hasSearched: true,
          results: [],
          error: 'Đã xảy ra lỗi khi tìm kiếm.',
        }));
      }
    },
    []
  );

  const searchFromHistory = useCallback(
    async (historyItem: SearchHistoryItem) => {
      setState((prev) => ({
        ...prev,
        query: historyItem.keyword,
        showSuggestions: false,
        isSearching: true,
        error: null,
      }));

      try {
        const response = await searchService.searchByName({
          keyword: historyItem.keyword,
          pagination: { page: 1, limit: 20 },
        });

        setState((prev) => ({
          ...prev,
          results: response?.results ?? [],
          relatedKeywords: response?.relatedKeywords ?? [],
          sessionId: response?.sessionId ?? null,
          meta: response?.meta ?? null,
          isSearching: false,
          hasSearched: true,
        }));
      } catch {
        setState((prev) => ({
          ...prev,
          isSearching: false,
          hasSearched: true,
          results: [],
          error: 'Đã xảy ra lỗi khi tìm kiếm.',
        }));
      }
    },
    []
  );

  const searchFromPopular = useCallback(
    async (popularItem: PopularSearch) => {
      setState((prev) => ({
        ...prev,
        query: popularItem.keyword,
        showSuggestions: false,
        isSearching: true,
        error: null,
      }));

      try {
        const response = await searchService.searchByName({
          keyword: popularItem.keyword,
          pagination: { page: 1, limit: 20 },
        });

        setState((prev) => ({
          ...prev,
          results: response?.results ?? [],
          relatedKeywords: response?.relatedKeywords ?? [],
          sessionId: response?.sessionId ?? null,
          meta: response?.meta ?? null,
          isSearching: false,
          hasSearched: true,
        }));
      } catch {
        setState((prev) => ({
          ...prev,
          isSearching: false,
          hasSearched: true,
          results: [],
          error: 'Đã xảy ra lỗi khi tìm kiếm.',
        }));
      }
    },
    []
  );

  const loadPopularSearches = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoadingPopular: true }));

    try {
      const searches = await searchService.getPopularSearches(10);
      console.log('[useNameSearch] Popular searches loaded:', searches?.length ?? 0);
      setState((prev) => ({
        ...prev,
        popularSearches: searches ?? [],
        isLoadingPopular: false,
      }));
    } catch (err) {
      console.error('[useNameSearch] Error loading popular searches:', err);
      setState((prev) => ({ 
        ...prev, 
        isLoadingPopular: false,
        popularSearches: [],
      }));
    }
  }, []);

  const loadSearchHistory = useCallback(async () => {
    try {
      const history = await searchService.getSearchHistory(10);
      setState((prev) => ({
        ...prev,
        searchHistory: history ?? [],
      }));
    } catch {
      // Silent fail for history
      setState((prev) => ({ ...prev, searchHistory: [] }));
    }
  }, []);

  const hideSuggestions = useCallback(() => {
    setState((prev) => ({ ...prev, showSuggestions: false }));
  }, []);

  const reset = useCallback(() => {
    if (autocompleteDebounce.current) {
      clearTimeout(autocompleteDebounce.current);
    }
    setState(initialState);
  }, []);

  return {
    ...state,
    setQuery,
    search,
    searchFromSuggestion,
    searchFromHistory,
    searchFromPopular,
    loadAutocomplete,
    loadPopularSearches,
    loadSearchHistory,
    hideSuggestions,
    reset,
  };
};

