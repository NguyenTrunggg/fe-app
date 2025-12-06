import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { recipeService } from '@/services/recipe.service';
import { useBatchCheckFavorites } from './use-favorites';
import { useAuth } from '@/contexts/AuthContext';
import type { GetRecipesParams, RecipeItem, RecipeFeedItem } from '@/types/recipe.types';

/**
 * Helper: Format time ago from date string
 */
const formatTimeAgo = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  return date.toLocaleDateString('vi-VN');
};

/**
 * Helper: Transform API recipe to Feed item format
 */
const transformToFeedItem = (
  recipe: RecipeItem,
  favoriteStatuses?: Record<string, { isFavorite: boolean }>
): RecipeFeedItem => ({
  id: recipe.id,
  author: {
    id: recipe.createdBy?.id || 'system',
    name: recipe.createdBy?.fullName || 'TasteCraft',
    avatar: recipe.createdBy?.avatar || 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=100&h=100&fit=crop',
    isFollowing: false, // TODO: Check from user's following list
  },
  title: recipe.title,
  description: recipe.description || '',
  image: recipe.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&h=400&fit=crop',
  timeAgo: formatTimeAgo(recipe.createdAt),
  likes: recipe.totalFavorites,
  comments: recipe.totalRatings,
  reposts: 0, // Not in API yet
  shares: Math.floor(recipe.viewCount / 10), // Estimate
  isLiked: favoriteStatuses?.[recipe.id]?.isFavorite ?? false,
  difficulty: recipe.difficulty,
  totalTime: recipe.totalTime,
  averageRating: recipe.averageRating,
});

/**
 * Hook: Get recipes for home feed
 */
export const useRecipes = (params?: GetRecipesParams) => {
  return useQuery({
    queryKey: ['recipes', params],
    queryFn: () => recipeService.getRecipes(params),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

/**
 * Hook: Get recipes transformed for feed display with infinite scroll
 */
export const useRecipeFeed = (params?: Omit<GetRecipesParams, 'page'>) => {
  const { user, isAuthenticated } = useAuth();

  // Sử dụng useInfiniteQuery để accumulate các pages
  const query = useInfiniteQuery({
    queryKey: ['recipes', params],
    queryFn: ({ pageParam = 1 }) => {
      return recipeService.getRecipes({
        ...params,
        page: pageParam,
        limit: params?.limit || 10,
      });
    },
    getNextPageParam: (lastPage) => {
      const { pagination } = lastPage;
      if (pagination && pagination.page < pagination.totalPages) {
        return pagination.page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Flatten tất cả items từ tất cả pages
  const allItems = query.data?.pages.flatMap((page) => page.items) || [];

  // Lấy danh sách recipeIds để batch check favorite status
  const recipeIds = allItems.map((item) => item.id);
  const { data: favoriteStatuses } = useBatchCheckFavorites(recipeIds);

  // Transform với favorite statuses
  const feedItems: RecipeFeedItem[] = allItems.map((item) =>
    transformToFeedItem(item, favoriteStatuses)
  );

  // Lấy pagination từ page cuối cùng
  const lastPage = query.data?.pages[query.data.pages.length - 1];
  const pagination = lastPage?.pagination;

  return {
    ...query,
    feedItems,
    pagination,
    isEmpty: !query.isLoading && feedItems.length === 0,
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
  };
};

/**
 * Hook: Get single recipe detail by ID
 */
export const useRecipeDetail = (id: string | undefined) => {
  return useQuery({
    queryKey: ['recipe', id],
    queryFn: () => recipeService.getRecipeById(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
};
