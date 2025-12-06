import { useState, useRef, useCallback } from 'react';
import { View, ScrollView, StyleSheet, Text, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { useRecipeDetail } from '@/hooks/use-recipes';
import { useCheckFavorite, useToggleFavorite } from '@/hooks/use-favorites';
import { useAuth } from '@/contexts/AuthContext';
import {
  RecipeDetailHeader,
  IngredientsList,
  CookingSteps,
  ReviewsSection,
  CookingModeScreen,
} from '@/components/recipe';

export default function RecipeDetailScreen() {
  const { id, scrollToReviews } = useLocalSearchParams<{ id: string; scrollToReviews?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [showCookingMode, setShowCookingMode] = useState(false);
  const { user, isAuthenticated } = useAuth();

  const scrollViewRef = useRef<ScrollView>(null);
  const reviewsSectionRef = useRef<View>(null);
  const [reviewsSectionY, setReviewsSectionY] = useState<number | null>(null);

  const { data: recipe, isLoading, isError, error, refetch } = useRecipeDetail(id);
  const { data: favoriteStatus, isLoading: isLoadingFavorite } = useCheckFavorite(id);
  const { toggle, isLoading: isTogglingFavorite } = useToggleFavorite();

  const isFavorite = favoriteStatus?.isFavorite ?? false;

  // Scroll to reviews section when returning from write-review
  useFocusEffect(
    useCallback(() => {
      if (scrollToReviews === 'true' && reviewsSectionY !== null && scrollViewRef.current) {
        // Wait a bit for layout to complete, then scroll
        setTimeout(() => {
          scrollViewRef.current?.scrollTo({ y: reviewsSectionY - 20, animated: true });
        }, 500);
      }
    }, [scrollToReviews, reviewsSectionY])
  );

  const handleReviewsSectionLayout = (event: any) => {
    const { y } = event.nativeEvent.layout;
    setReviewsSectionY(y);
  };

  const handleBackPress = () => {
    router.back();
  };

  const handleSharePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // TODO: Share functionality
  };

  const handleFavoritePress = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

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

    if (!id) return;

    try {
      await toggle(id, isFavorite);
      // Success feedback đã được xử lý trong hook
    } catch (error: any) {
      // Error đã được xử lý trong hook, chỉ log thêm nếu cần
      console.error('Error toggling favorite:', error);
    }
  };

  const handleStartCooking = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowCookingMode(true);
  };

  const handleCloseCookingMode = () => {
    setShowCookingMode(false);
  };

  // Loading state
  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FF6B00" />
        <Text style={styles.loadingText}>Đang tải công thức...</Text>
      </View>
    );
  }

  // Error state
  if (isError || !recipe) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorEmoji}>😕</Text>
        <Text style={styles.errorTitle}>Không thể tải công thức</Text>
        <Text style={styles.errorMessage}>
          {error?.message || 'Đã xảy ra lỗi. Vui lòng thử lại sau.'}
        </Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Thử lại</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
          <Text style={styles.backText}>← Quay lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Show Cooking Mode Screen
  if (showCookingMode && recipe && recipe.steps && recipe.steps.length > 0) {
    return (
      <CookingModeScreen
        steps={recipe.steps}
        recipeTitle={recipe.title}
        onClose={handleCloseCookingMode}
      />
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        {/* Hero Header */}
        <RecipeDetailHeader
          recipe={recipe}
          onBackPress={handleBackPress}
          onSharePress={handleSharePress}
          onFavoritePress={handleFavoritePress}
          isFavorite={isFavorite}
          isLoadingFavorite={isLoadingFavorite || isTogglingFavorite}
        />

        {/* Description */}
        {recipe.description && (
          <View style={styles.descriptionContainer}>
            <Text style={styles.description}>{recipe.description}</Text>
          </View>
        )}

        {/* Time Details */}
        <View style={styles.timeContainer}>
          <View style={styles.timeItem}>
            <Text style={styles.timeLabel}>Chuẩn bị</Text>
            <Text style={styles.timeValue}>{recipe.prepTime} phút</Text>
          </View>
          <View style={styles.timeDivider} />
          <View style={styles.timeItem}>
            <Text style={styles.timeLabel}>Nấu</Text>
            <Text style={styles.timeValue}>{recipe.cookTime} phút</Text>
          </View>
          <View style={styles.timeDivider} />
          <View style={styles.timeItem}>
            <Text style={styles.timeLabel}>Tổng</Text>
            <Text style={styles.timeValue}>{recipe.totalTime} phút</Text>
          </View>
        </View>

        {/* Ingredients */}
        {recipe.ingredients && recipe.ingredients.length > 0 && (
          <IngredientsList ingredients={recipe.ingredients} servings={recipe.servings} />
        )}

        {/* Cooking Steps */}
        {recipe.steps && recipe.steps.length > 0 && <CookingSteps steps={recipe.steps} />}

        {/* Reviews */}
        <View ref={reviewsSectionRef} onLayout={handleReviewsSectionLayout}>
          <ReviewsSection
            ratingsSummary={recipe.ratingsSummary}
            reviews={recipe.recentReviews}
            onWriteReviewPress={() => {
              if (!isAuthenticated || !user) {
                Alert.alert(
                  'Đăng nhập yêu cầu',
                  'Vui lòng đăng nhập để đánh giá công thức',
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
              router.push(`/recipe/${id}/write-review`);
            }}
            onSeeAllPress={() => {
              // TODO: Navigate to all reviews
            }}
          />
        </View>

        {/* Bottom Spacing */}
        <View style={{ height: insets.bottom + 100 }} />
      </ScrollView>

      {/* Sticky Bottom CTA */}
      {recipe && recipe.steps && recipe.steps.length > 0 && (
        <View style={[styles.bottomCta, { paddingBottom: insets.bottom + 16 }]}>
          <TouchableOpacity
            style={styles.startCookingButton}
            onPress={handleStartCooking}
            accessibilityRole="button"
            accessibilityLabel="Bắt đầu nấu"
          >
            <Ionicons name="play-circle" size={22} color="#fff" />
            <Text style={styles.startCookingText}>Bắt đầu nấu</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
  },
  scrollView: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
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
    backgroundColor: '#FF6B00',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    marginBottom: 12,
  },
  retryText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  backButton: {
    paddingVertical: 8,
  },
  backText: {
    fontSize: 15,
    color: '#666',
  },
  descriptionContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  description: {
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
  },
  timeContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  timeItem: {
    flex: 1,
    alignItems: 'center',
  },
  timeLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  timeValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
  },
  timeDivider: {
    width: 1,
    backgroundColor: '#E5E5E5',
    marginVertical: 4,
  },
  bottomCta: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    paddingTop: 16,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  startCookingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FF6B00',
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  startCookingText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
  },
});

