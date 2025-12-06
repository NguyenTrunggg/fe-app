/**
 * Explore Screen - UC2: Tìm kiếm công thức
 * Tab 1: Tìm theo nguyên liệu (UC2.1)
 * Tab 2: Tìm theo tên món (UC2.2)
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';

import {
  IngredientInput,
  NameSearchInput,
  PopularIngredients,
  PopularSearches,
  SearchButton,
  SearchEmptyState,
  SearchResultsList,
  SearchTabBar,
  SearchTabType,
  SelectedIngredientsList,
} from '@/components/search';
import { useIngredientSearch } from '@/hooks/use-ingredient-search';
import { useNameSearch } from '@/hooks/use-name-search';

const logoSource = require('@/assets/images/icon.png');

export default function ExploreScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<SearchTabType>('ingredients');
  const hasLoadedRef = useRef(false);

  // Hooks for each search type
  const ingredientSearch = useIngredientSearch();
  const nameSearch = useNameSearch();

  // Load initial data on mount (only once)
  useEffect(() => {
    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true;
      console.log('[ExploreScreen] Loading initial data...');
      
      // Load data in background, don't block rendering
      ingredientSearch.loadPopularIngredients()
        .then(() => console.log('[ExploreScreen] Popular ingredients loaded'))
        .catch((err) => console.error('[ExploreScreen] Failed to load ingredients:', err));
        
      nameSearch.loadPopularSearches()
        .then(() => console.log('[ExploreScreen] Popular searches loaded'))
        .catch((err) => console.error('[ExploreScreen] Failed to load searches:', err));
        
      nameSearch.loadSearchHistory()
        .then(() => console.log('[ExploreScreen] Search history loaded'))
        .catch((err) => console.error('[ExploreScreen] Failed to load history:', err));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTabChange = useCallback((tab: SearchTabType) => {
    Keyboard.dismiss();
    setActiveTab(tab);
  }, []);

  // UC2.1: Handle ingredient search
  const handleIngredientAdd = useCallback(() => {
    if (ingredientSearch.query && ingredientSearch.query.trim()) {
      ingredientSearch.addIngredient(ingredientSearch.query);
    }
  }, [ingredientSearch]);

  const handleIngredientSearch = useCallback(() => {
    Keyboard.dismiss();
    ingredientSearch.search();
  }, [ingredientSearch]);

  // UC2.2: Handle name search
  const handleNameSearch = useCallback(() => {
    Keyboard.dismiss();
    nameSearch.search();
  }, [nameSearch]);

  // Render content based on active tab
  const renderIngredientSearchContent = () => {
    // Show results if searched
    if (ingredientSearch.hasSearched) {
      if (ingredientSearch.results.length === 0) {
        // UC2.1: No results - suggest AI
        return (
          <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
            <SelectedIngredientsList
              ingredients={ingredientSearch.selectedIngredients}
              onRemove={ingredientSearch.removeIngredient}
              onClear={ingredientSearch.clearIngredients}
            />
            <SearchEmptyState
              type={ingredientSearch.summary?.suggestAi ? 'suggest-ai' : 'no-results'}
              message="Không tìm thấy công thức phù hợp với nguyên liệu này."
              suggestions={ingredientSearch.suggestions}
              onSuggestionPress={ingredientSearch.addIngredient}
              actionLabel={ingredientSearch.summary?.suggestAi ? 'Sử dụng AI tạo công thức' : undefined}
              onActionPress={() => {
                if (ingredientSearch.selectedIngredients.length >= 2) {
                  router.push({
                    pathname: '/ai-recipe',
                    params: {
                      ingredients: JSON.stringify(ingredientSearch.selectedIngredients),
                    },
                  });
                }
              }}
            />
          </ScrollView>
        );
      }

      // Show results
      return (
        <SearchResultsList
          results={ingredientSearch.results}
          summary={ingredientSearch.summary}
          ListHeaderComponent={
            <SelectedIngredientsList
              ingredients={ingredientSearch.selectedIngredients}
              onRemove={ingredientSearch.removeIngredient}
              onClear={ingredientSearch.clearIngredients}
            />
          }
        />
      );
    }

    // Initial state - show input and popular ingredients
    return (
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        <SelectedIngredientsList
          ingredients={ingredientSearch.selectedIngredients}
          onRemove={ingredientSearch.removeIngredient}
          onClear={ingredientSearch.clearIngredients}
        />

        <PopularIngredients
          ingredients={ingredientSearch.popularIngredients}
          selectedIngredients={ingredientSearch.selectedIngredients}
          onSelect={(name) => {
            if (ingredientSearch.selectedIngredients.includes(name)) {
              ingredientSearch.removeIngredient(name);
            } else {
              ingredientSearch.addIngredient(name);
            }
          }}
          isLoading={ingredientSearch.isLoadingPopular}
        />

        {ingredientSearch.selectedIngredients.length === 0 && 
         !ingredientSearch.isLoadingPopular && 
         ingredientSearch.popularIngredients.length === 0 && (
          <SearchEmptyState
            type="no-ingredients"
            message="Nhập hoặc chọn các nguyên liệu bạn đang có để tìm công thức phù hợp."
          />
        )}
      </ScrollView>
    );
  };

  const renderNameSearchContent = () => {
    // Show results if searched
    if (nameSearch.hasSearched) {
      if (nameSearch.results.length === 0) {
        return (
          <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
            <SearchEmptyState
              type="no-results"
              message={`Không tìm thấy kết quả cho "${nameSearch.query}". Bạn có thể thử với từ khóa khác.`}
            />
            <PopularSearches
              popularSearches={nameSearch.popularSearches}
              searchHistory={[]}
              onSelectPopular={nameSearch.searchFromPopular}
              onSelectHistory={nameSearch.searchFromHistory}
            />
          </ScrollView>
        );
      }

      // Show results
      return (
        <SearchResultsList
          results={nameSearch.results}
          meta={nameSearch.meta}
          ListHeaderComponent={
            nameSearch.relatedKeywords.length > 0 ? (
              <View style={styles.relatedKeywords}>
                {/* Could show related keywords here */}
              </View>
            ) : undefined
          }
        />
      );
    }

    // Initial state - show popular and history
    return (
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        <PopularSearches
          popularSearches={nameSearch.popularSearches}
          searchHistory={nameSearch.searchHistory}
          onSelectPopular={nameSearch.searchFromPopular}
          onSelectHistory={nameSearch.searchFromHistory}
          isLoading={nameSearch.isLoadingPopular}
        />
      </ScrollView>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Image source={logoSource} style={styles.logo} />
        </View>
      </View>

      {/* Tab Bar */}
      <SearchTabBar activeTab={activeTab} onTabChange={handleTabChange} />

      {/* Search Input based on active tab */}
      {activeTab === 'ingredients' ? (
        <IngredientInput
          value={ingredientSearch.query}
          onChangeText={ingredientSearch.setQuery}
          onAdd={handleIngredientAdd}
          onSubmit={handleIngredientSearch}
          placeholder="Nhập nguyên liệu bạn đang có..."
        />
      ) : (
        <NameSearchInput
          value={nameSearch.query}
          onChangeText={nameSearch.setQuery}
          onSearch={handleNameSearch}
          suggestions={nameSearch.suggestions}
          showSuggestions={nameSearch.showSuggestions}
          onSelectSuggestion={nameSearch.searchFromSuggestion}
          onDismissSuggestions={nameSearch.hideSuggestions}
          isLoading={nameSearch.isSearching}
          isLoadingAutocomplete={nameSearch.isLoadingAutocomplete}
          placeholder="Nhập tên món ăn..."
        />
      )}

      {/* Error Banner */}
      {(ingredientSearch.error || nameSearch.error) && (
        <View style={styles.errorBanner}>
          <View style={styles.errorContent}>
            <Text style={styles.errorText}>
              {activeTab === 'ingredients'
                ? ingredientSearch.error
                : nameSearch.error}
            </Text>
          </View>
        </View>
      )}

      {/* Content */}
      <View style={styles.content}>
        {activeTab === 'ingredients'
          ? renderIngredientSearchContent()
          : renderNameSearchContent()}
      </View>

      {/* Search Button for Ingredients Tab */}
      {activeTab === 'ingredients' && ingredientSearch.selectedIngredients.length > 0 && (
        <SearchButton
          onPress={handleIngredientSearch}
          title="Tìm công thức"
          isLoading={ingredientSearch.isSearching}
          ingredientCount={ingredientSearch.selectedIngredients.length}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF6EF',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  headerContent: {
    alignItems: 'center',
  },
  logo: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 16,
    paddingBottom: 100,
  },
  content: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    marginTop: 8,
  },
  relatedKeywords: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  errorBanner: {
    marginHorizontal: 16,
    marginBottom: 8,
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FECACA',
    overflow: 'hidden',
  },
  errorContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  errorText: {
    fontSize: 14,
    color: '#B42318',
  },
});
