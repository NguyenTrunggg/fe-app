import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { socialService } from '@/services/social.service';
import type { SubmitReviewRequest, GetReviewsParams } from '@/types/social.types';
import { useAuth } from '@/contexts/AuthContext';
import { Alert } from 'react-native';
import * as Haptics from 'expo-haptics';

/**
 * Hook: Get reviews for a recipe
 * UC4.5 - Xem đánh giá và bình luận
 */
export const useReviews = (recipeId: string | undefined, params?: GetReviewsParams) => {
  return useQuery({
    queryKey: ['reviews', recipeId, params],
    queryFn: () => socialService.getReviews(recipeId!, params),
    enabled: !!recipeId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

/**
 * Hook: Get review overview (statistics) for a recipe
 */
export const useReviewOverview = (recipeId: string | undefined) => {
  return useQuery({
    queryKey: ['review-overview', recipeId],
    queryFn: () => socialService.getReviewOverview(recipeId!),
    enabled: !!recipeId,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
};

/**
 * Hook: Get user's review for a recipe (if exists)
 * Optimized: Only fetch first page and check if user's review is there
 * If not found, user likely hasn't reviewed yet
 */
export const useUserReview = (recipeId: string | undefined, userId: string | undefined) => {
  return useQuery({
    queryKey: ['reviews', recipeId, { userId }],
    queryFn: async () => {
      if (!recipeId || !userId) return null;
      // Only fetch first page (10 reviews) to check if user has reviewed
      // Most users will review early, so their review should be in first page
      const response = await socialService.getReviews(recipeId, { limit: 10, page: 1 });
      // Find user's review
      const userReview = response.items.find((review) => review.author.id === userId);
      
      // If not found in first page and there are more reviews, check if we need to search more
      // But for performance, we'll assume if not in first 10, user hasn't reviewed
      // This is a trade-off: faster load vs potentially missing existing review
      return userReview || null;
    },
    enabled: !!recipeId && !!userId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    // Don't refetch on mount if we have cached data
    refetchOnMount: false,
    // Load in background, don't block UI
    suspense: false,
  });
};

/**
 * Hook: Submit review for a recipe
 * UC4.4 - Gửi đánh giá và bình luận
 */
export const useSubmitReview = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: (data: SubmitReviewRequest) => socialService.submitReview(data),
    onSuccess: (data, variables) => {
      // Invalidate reviews list
      queryClient.invalidateQueries({ queryKey: ['reviews', variables.recipeId] });
      // Invalidate review overview
      queryClient.invalidateQueries({ queryKey: ['review-overview', variables.recipeId] });
      // Invalidate recipe detail để cập nhật rating
      queryClient.invalidateQueries({ queryKey: ['recipe', variables.recipeId] });

      // Haptic feedback
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || 'Không thể gửi đánh giá. Vui lòng thử lại.';
      Alert.alert('Lỗi', message);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });
};

