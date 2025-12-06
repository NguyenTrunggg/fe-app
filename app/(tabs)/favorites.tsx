import { useState, useCallback, useEffect, useMemo } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Alert,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';

import { FavoriteCard, FavoritesHeader, FavoritesFilters, FavoritesEmptyState } from '@/components/favorites';
import { useFavorites, useRemoveFavorite } from '@/hooks/use-favorites';
import { useAuth } from '@/contexts/AuthContext';
import type { FavoriteListParams } from '@/types/social.types';

export default function FavoritesScreen() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [filters, setFilters] = useState<FavoriteListParams>({
    page: 1,
    limit: 20,
    sortBy: 'recent',
  });
  const [allItems, setAllItems] = useState<Array<import('@/types/social.types').FavoriteListItem>>([]);
  const [filterKey, setFilterKey] = useState<string>('');

  const {
    data: favoritesData,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useFavorites(filters);

  const removeFavorite = useRemoveFavorite();

  // Generate filter key to detect filter changes (excluding page)
  const currentFilterKey = useMemo(() => {
    const { page, ...rest } = filters;
    return JSON.stringify(rest);
  }, [filters.categoryId, filters.difficulty, filters.search, filters.sortBy]);

  // Reset items when filter changes (excluding page)
  useEffect(() => {
    if (currentFilterKey !== filterKey) {
      setFilterKey(currentFilterKey);
      setAllItems([]);
    }
  }, [currentFilterKey, filterKey]);

  // Append or replace items based on page
  useEffect(() => {
    if (favoritesData?.items) {
      if (filters.page === 1) {
        // Replace items on first page or filter change
        setAllItems(favoritesData.items);
      } else {
        // Append items when loading more
        setAllItems((prev) => [...prev, ...favoritesData.items]);
      }
    }
  }, [favoritesData?.items, filters.page]);

  // Calculate hasMore based on pagination
  const hasMore = useMemo(() => {
    const currentPage = filters.page || 1;
    const totalPages = favoritesData?.pagination?.totalPages || 0;
    return currentPage < totalPages;
  }, [filters.page, favoritesData?.pagination?.totalPages]);

  const onRefresh = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFilters((prev) => ({ ...prev, page: 1 }));
    await refetch();
  }, [refetch]);

  const handleLoadMore = useCallback(() => {
    if (hasMore && !isFetching) {
      setFilters((prev) => ({ ...prev, page: (prev.page || 1) + 1 }));
    }
  }, [hasMore, isFetching]);

  const handleRemovePress = useCallback(
    async (recipeId: string) => {
      try {
        // Optimistic update: remove from local state immediately
        setAllItems((prev) => prev.filter((item) => item.recipeId !== recipeId));
        await removeFavorite.mutateAsync(recipeId);
        // Success - hook will invalidate queries and refetch
      } catch (error: any) {
        // Rollback: refetch to restore correct state
        refetch();
        // Error đã được xử lý trong hook
        console.error('Error removing favorite:', error);
      }
    },
    [removeFavorite, refetch]
  );

  const handleSharePress = useCallback((recipeId: string) => {
    // TODO: Implement share functionality (UC4.6)
    Alert.alert('Chia sẻ', 'Tính năng chia sẻ sẽ được triển khai sau');
  }, []);

  const handleSearchPress = useCallback(() => {
    // TODO: Implement search modal
    Alert.alert('Tìm kiếm', 'Tính năng tìm kiếm sẽ được triển khai sau');
  }, []);

  const handleFilterChange = useCallback((newFilters: FavoriteListParams) => {
    // Reset to page 1 when filters change
    setFilters({ ...newFilters, page: 1 });
  }, []);

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.authRequiredContainer}>
          <Text style={styles.authRequiredText}>Vui lòng đăng nhập để xem công thức yêu thích</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Error State
  if (isError) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <FavoritesHeader totalFavorites={0} />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            {error?.response?.data?.message || 'Không thể tải danh sách yêu thích. Vui lòng thử lại sau.'}
          </Text>
          <Text style={styles.retryText} onPress={onRefresh}>
            Làm mới
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const totalFavorites = favoritesData?.summary?.totalFavorites || favoritesData?.pagination?.total || 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FavoritesHeader totalFavorites={totalFavorites} />
      <FavoritesFilters filters={filters} onFilterChange={handleFilterChange} onSearchPress={handleSearchPress} />

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF7A18" />
        </View>
      ) : allItems.length === 0 ? (
        <FavoritesEmptyState />
      ) : (
        <FlatList
          data={allItems}
          renderItem={({ item }) => (
            <FavoriteCard
              item={item}
              onRemovePress={() => handleRemovePress(item.recipeId)}
              onSharePress={() => handleSharePress(item.recipeId)}
            />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={isFetching} onRefresh={onRefresh} tintColor="#FF7A18" />}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetching && (filters.page || 1) > 1 && hasMore ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color="#FF7A18" />
              </View>
            ) : null
          }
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
  listContent: {
    paddingTop: 8,
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  errorText: {
    fontSize: 15,
    color: '#6C7483',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF7A18',
  },
  authRequiredContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  authRequiredText: {
    fontSize: 16,
    color: '#6C7483',
    textAlign: 'center',
  },
  footerLoader: {
    paddingVertical: 16,
    alignItems: 'center',
  },
});

