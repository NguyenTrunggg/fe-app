import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { socialService } from '@/services/social.service';
import type {
  FavoriteListParams,
  AddFavoriteRequest,
  BatchCheckFavoriteRequest,
  BatchFavoriteStatus,
} from '@/types/social.types';
import { useAuth } from '@/contexts/AuthContext';
import { Alert } from 'react-native';
import * as Haptics from 'expo-haptics';

/**
 * Hook: Get user's favorite recipes
 * UC4.3 - Xem danh sách công thức yêu thích
 */
export const useFavorites = (params?: FavoriteListParams) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['favorites', params],
    queryFn: () => socialService.getFavorites(params),
    enabled: !!user, // Chỉ fetch khi đã đăng nhập
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

/**
 * Hook: Add recipe to favorites
 * UC4.1 - Thêm công thức vào yêu thích
 */
export const useAddFavorite = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: (data: AddFavoriteRequest) => socialService.addFavorite(data),
    onMutate: async (variables) => {
      // Cancel outgoing refetches để tránh overwrite optimistic update
      await queryClient.cancelQueries({ queryKey: ['favorite-status', variables.recipeId] });
      await queryClient.cancelQueries({ queryKey: ['favorite-status-batch'] });

      // Snapshot giá trị cũ để rollback nếu có lỗi
      const previousStatus = queryClient.getQueryData(['favorite-status', variables.recipeId]);
      const batchQueries = queryClient.getQueriesData({ queryKey: ['favorite-status-batch'] });
      const previousBatchStatuses = new Map();
      batchQueries.forEach(([queryKey, data]) => {
        if (data) {
          previousBatchStatuses.set(queryKey, data);
        }
      });

      // Optimistic update: Cập nhật favorite status ngay lập tức
      queryClient.setQueryData(['favorite-status', variables.recipeId], {
        recipeId: variables.recipeId,
        isFavorite: true,
        favoritedAt: new Date().toISOString(),
      });

      // Optimistic update cho batch check - cập nhật tất cả batch queries có chứa recipeId này
      batchQueries.forEach(([queryKey, data]) => {
        if (data && typeof data === 'object') {
          const batchData = data as Record<string, { isFavorite: boolean; favoritedAt?: string | null }>;
          // Chỉ update nếu batch data có chứa recipeId này
          if (batchData[variables.recipeId] !== undefined) {
            queryClient.setQueryData(queryKey, {
              ...batchData,
              [variables.recipeId]: {
                isFavorite: true,
                favoritedAt: new Date().toISOString(),
              },
            });
          }
        }
      });

      return { previousStatus, previousBatchStatuses };
    },
    onSuccess: (data, variables) => {
      // Invalidate favorites list
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      // Không invalidate batch check ngay vì đã optimistic update
      // Batch check sẽ được refetch tự động khi stale (sau 2 phút) hoặc khi cần
      // Invalidate recipe detail để cập nhật trạng thái yêu thích
      queryClient.invalidateQueries({ queryKey: ['recipe', variables.recipeId] });
      // Invalidate recipes list để cập nhật totalFavorites
      queryClient.invalidateQueries({ queryKey: ['recipes'] });

      // Haptic feedback
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    },
    onError: (error: any, variables, context) => {
      // Rollback optimistic update nếu có lỗi
      if (context?.previousStatus) {
        queryClient.setQueryData(['favorite-status', variables.recipeId], context.previousStatus);
      } else {
        // Nếu không có previousStatus, invalidate để refetch
        queryClient.invalidateQueries({ queryKey: ['favorite-status', variables.recipeId] });
      }

      // Rollback batch check
      if (context?.previousBatchStatuses) {
        context.previousBatchStatuses.forEach((data, queryKey) => {
          queryClient.setQueryData(queryKey, data);
        });
      } else {
        queryClient.invalidateQueries({ queryKey: ['favorite-status-batch'] });
      }

      const message =
        error?.response?.data?.message || 'Không thể thêm vào yêu thích. Vui lòng thử lại.';
      Alert.alert('Lỗi', message);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });
};

/**
 * Hook: Remove recipe from favorites
 * UC4.2 - Gỡ công thức khỏi yêu thích
 */
export const useRemoveFavorite = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: (recipeId: string) => socialService.removeFavorite(recipeId),
    onMutate: async (recipeId) => {
      // Cancel outgoing refetches để tránh overwrite optimistic update
      await queryClient.cancelQueries({ queryKey: ['favorite-status', recipeId] });
      await queryClient.cancelQueries({ queryKey: ['favorite-status-batch'] });

      // Snapshot giá trị cũ để rollback nếu có lỗi
      const previousStatus = queryClient.getQueryData(['favorite-status', recipeId]);
      const batchQueries = queryClient.getQueriesData({ queryKey: ['favorite-status-batch'] });
      const previousBatchStatuses = new Map();
      batchQueries.forEach(([queryKey, data]) => {
        if (data) {
          previousBatchStatuses.set(queryKey, data);
        }
      });

      // Optimistic update: Cập nhật favorite status ngay lập tức
      queryClient.setQueryData(['favorite-status', recipeId], {
        recipeId,
        isFavorite: false,
        favoritedAt: null,
      });

      // Optimistic update cho batch check - cập nhật tất cả batch queries có chứa recipeId này
      batchQueries.forEach(([queryKey, data]) => {
        if (data && typeof data === 'object') {
          const batchData = data as Record<string, { isFavorite: boolean; favoritedAt?: string | null }>;
          // Chỉ update nếu batch data có chứa recipeId này
          if (batchData[recipeId] !== undefined) {
            queryClient.setQueryData(queryKey, {
              ...batchData,
              [recipeId]: {
                isFavorite: false,
                favoritedAt: null,
              },
            });
          }
        }
      });

      return { previousStatus, previousBatchStatuses };
    },
    onSuccess: (_, recipeId) => {
      // Invalidate favorites list
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      // Không invalidate batch check ngay vì đã optimistic update
      // Batch check sẽ được refetch tự động khi stale (sau 2 phút) hoặc khi cần
      // Invalidate recipe detail
      queryClient.invalidateQueries({ queryKey: ['recipe', recipeId] });
      // Invalidate recipes list để cập nhật totalFavorites
      queryClient.invalidateQueries({ queryKey: ['recipes'] });

      // Haptic feedback
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    },
    onError: (error: any, recipeId, context) => {
      // Rollback optimistic update nếu có lỗi
      if (context?.previousStatus) {
        queryClient.setQueryData(['favorite-status', recipeId], context.previousStatus);
      } else {
        // Nếu không có previousStatus, invalidate để refetch
        queryClient.invalidateQueries({ queryKey: ['favorite-status', recipeId] });
      }

      // Rollback batch check
      if (context?.previousBatchStatuses) {
        context.previousBatchStatuses.forEach((data, queryKey) => {
          queryClient.setQueryData(queryKey, data);
        });
      } else {
        queryClient.invalidateQueries({ queryKey: ['favorite-status-batch'] });
      }

      const message =
        error?.response?.data?.message || 'Không thể gỡ khỏi yêu thích. Vui lòng thử lại.';
      Alert.alert('Lỗi', message);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });
};

/**
 * Hook: Check if recipe is in user's favorites
 * UC4.1 - Kiểm tra trạng thái yêu thích
 */
export const useCheckFavorite = (recipeId: string | undefined) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['favorite-status', recipeId],
    queryFn: () => socialService.checkFavorite(recipeId!),
    enabled: !!user && !!recipeId,
    staleTime: 1000 * 60 * 2, // 2 minutes - data được coi là fresh trong 2 phút
    // Chỉ refetch khi data đã stale (quá 2 phút)
    refetchOnWindowFocus: false, // Không refetch khi focus để tránh spam API
    refetchOnMount: false, // Không refetch khi mount nếu data còn fresh
    refetchOnReconnect: true, // Chỉ refetch khi reconnect network
  });
};

/**
 * Hook: Batch check favorite status for multiple recipes
 * UC4.1 - Kiểm tra trạng thái yêu thích cho nhiều công thức
 */
export const useBatchCheckFavorites = (recipeIds: string[]) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['favorite-status-batch', recipeIds.sort().join(',')],
    queryFn: () => socialService.batchCheckFavorites({ recipeIds }),
    enabled: !!user && recipeIds.length > 0,
    staleTime: 1000 * 60 * 2, // 2 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: true,
  });
};

/**
 * Hook: Toggle favorite status (add/remove)
 * Utility hook để toggle yêu thích dễ dàng
 */
export const useToggleFavorite = () => {
  const queryClient = useQueryClient();
  const addFavorite = useAddFavorite();
  const removeFavorite = useRemoveFavorite();

  const toggle = async (recipeId: string, isFavorite: boolean) => {
    try {
      if (isFavorite) {
        await removeFavorite.mutateAsync(recipeId);
      } else {
        await addFavorite.mutateAsync({ recipeId });
      }
      // Favorite status đã được cập nhật optimistic trong onSuccess của mutations
    } catch (error) {
      // Rollback optimistic update nếu có lỗi
      queryClient.invalidateQueries({ queryKey: ['favorite-status', recipeId] });
      // Error handling is done in individual mutations
      throw error;
    }
  };

  return {
    toggle,
    isLoading: addFavorite.isPending || removeFavorite.isPending,
  };
};

