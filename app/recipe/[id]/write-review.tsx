import { useLocalSearchParams } from 'expo-router';
import { WriteReviewScreen } from '@/components/recipe';
import { useRecipeDetail } from '@/hooks/use-recipes';
import { useUserReview } from '@/hooks/use-reviews';
import { useAuth } from '@/contexts/AuthContext';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';

export default function WriteReviewPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { data: recipe, isLoading: isLoadingRecipe } = useRecipeDetail(id);
  // Load user review in background, don't block UI
  const { data: userReview } = useUserReview(id, user?.id);

  // Transform user review to existingReview format
  const existingReview = userReview
    ? {
        rating: userReview.rating,
        comment: userReview.comment || undefined,
        tags: userReview.tags || [],
        imageUrl: userReview.imageUrl || undefined,
      }
    : null;

  // Only show loading for recipe, not for user review
  if (isLoadingRecipe) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF7A18" />
        <Text style={styles.loadingText}>Đang tải...</Text>
      </View>
    );
  }

  if (!recipe) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Không tìm thấy công thức</Text>
      </View>
    );
  }

  return (
    <WriteReviewScreen
      recipeId={recipe.id}
      recipeTitle={recipe.title}
      existingReview={existingReview}
    />
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF6EF',
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
    color: '#6C7483',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF6EF',
    padding: 32,
  },
  errorText: {
    fontSize: 16,
    color: '#B42318',
  },
});

