import { useCallback, useState } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  Text,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';

import { FeedHeader, RecipePostCard } from '@/components/feed';
import { useRecipeFeed } from '@/hooks/use-recipes';
import { useToggleFavorite } from '@/hooks/use-favorites';
import { useAuth } from '@/contexts/AuthContext';
import type { RecipeFeedItem } from '@/types/recipe.types';

export default function HomeScreen() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const { toggle, isLoading: isTogglingFavorite } = useToggleFavorite();

  const {
    feedItems,
    pagination,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
    isEmpty,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useRecipeFeed({
    limit: 10,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const onRefresh = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await refetch();
  }, [refetch]);

  const handleLikePress = useCallback(
    async (postId: string, currentIsLiked: boolean) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      // Kiểm tra đăng nhập
      if (!isAuthenticated || !user) {
        Alert.alert(
          'Đăng nhập yêu cầu',
          'Vui lòng đăng nhập để thêm công thức vào yêu thích',
          [
            { text: 'Hủy', style: 'cancel' },
            {
              text: 'Đăng nhập',
              onPress: () => {
                router.push('/auth/login');
              },
            },
          ]
        );
        return;
      }

      try {
        await toggle(postId, currentIsLiked);
        // Success - optimistic update đã được xử lý trong hook
      } catch (error: any) {
        // Error đã được xử lý trong hook
        console.error('Error toggling favorite:', error);
      }
    },
    [isAuthenticated, user, toggle, router]
  );

  const handleSearchPress = useCallback(() => {
    router.push('/(tabs)/explore');
  }, [router]);

  const handlePostPress = useCallback(
    (postId: string) => {
      router.push(`/recipe/${postId}`);
    },
    [router]
  );

  const renderPost = useCallback(
    ({ item }: { item: RecipeFeedItem }) => {
      return (
        <RecipePostCard
          post={item}
          onLikePress={() => handleLikePress(item.id, item.isLiked)}
          onCommentPress={() => {
            // TODO: Navigate to comments
          }}
          onSharePress={() => {
            // TODO: Share functionality
          }}
          onPostPress={() => handlePostPress(item.id)}
        />
      );
    },
    [handleLikePress, handlePostPress]
  );

  const keyExtractor = useCallback((item: RecipeFeedItem) => item.id, []);

  // Loading state
  if (isLoading && feedItems.length === 0) {
    return (
      <View style={styles.container}>
        <FeedHeader onSearchPress={handleSearchPress} />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#FF6B00" />
          <Text style={styles.loadingText}>Đang tải công thức...</Text>
        </View>
      </View>
    );
  }

  // Error state
  if (isError && feedItems.length === 0) {
    return (
      <View style={styles.container}>
        <FeedHeader onSearchPress={handleSearchPress} />
        <View style={styles.centerContainer}>
          <Text style={styles.errorEmoji}>😕</Text>
          <Text style={styles.errorTitle}>Không thể tải dữ liệu</Text>
          <Text style={styles.errorMessage}>
            {error?.message || 'Đã xảy ra lỗi. Vui lòng thử lại sau.'}
          </Text>
          <Text style={styles.retryButton} onPress={() => refetch()}>
            Thử lại
          </Text>
        </View>
      </View>
    );
  }

  // Empty state
  if (isEmpty) {
    return (
      <View style={styles.container}>
        <FeedHeader onSearchPress={handleSearchPress} />
        <View style={styles.centerContainer}>
          <Text style={styles.emptyEmoji}>🍳</Text>
          <Text style={styles.emptyTitle}>Chưa có công thức nào</Text>
          <Text style={styles.emptyMessage}>
            Hãy là người đầu tiên chia sẻ công thức nấu ăn!
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FeedHeader onSearchPress={handleSearchPress} />

      <FlatList
        data={feedItems}
        renderItem={renderPost}
        keyExtractor={keyExtractor}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={onRefresh}
            tintColor="#FF6B00"
          />
        }
        contentContainerStyle={styles.listContent}
        ListFooterComponent={
          isFetchingNextPage ? (
            <View style={styles.loadingMore}>
              <ActivityIndicator size="small" color="#999" />
            </View>
          ) : null
        }
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage && !isFetching) {
            fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.5}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  listContent: {
    paddingBottom: 100,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: '#666',
  },
  errorEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  retryButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF6B00',
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  loadingMore: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});
