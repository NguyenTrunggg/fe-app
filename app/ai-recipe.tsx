/**
 * AI Recipe Generation Screen - UC2.3
 * Màn hình tạo công thức bằng AI khi không tìm thấy kết quả
 */

import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { useAiRecipe } from '@/hooks/use-ai-recipe';
import { AiRecipeIngredient, AiRecipeStep } from '@/types/search.types';
import { useAuth } from '@/contexts/AuthContext';

// Component để hiển thị ingredients cho AI recipe
const AiIngredientsList = ({
  ingredients,
  servings,
}: {
  ingredients: AiRecipeIngredient[];
  servings: number;
}) => {
  return (
    <View style={styles.sectionContainer}>
      <View style={styles.sectionHeader}>
        <View style={styles.titleRow}>
          <Ionicons name="basket-outline" size={22} color="#FF7A18" />
          <Text style={styles.sectionTitle}>Nguyên liệu</Text>
        </View>
        <View style={styles.servingsBadge}>
          <Ionicons name="people-outline" size={14} color="#6C7483" />
          <Text style={styles.servingsText}>{servings} người</Text>
        </View>
      </View>

      <View style={styles.list}>
        {ingredients.map((item, index) => (
          <View key={`${item.name}-${index}`} style={styles.ingredientItem}>
            <View style={styles.bulletPoint} />
            <View style={styles.ingredientInfo}>
              <Text style={styles.ingredientName}>{item.name}</Text>
            </View>
            <Text style={styles.ingredientQuantity}>
              {item.amount} {item.unit}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

// Component để hiển thị steps cho AI recipe
const AiCookingSteps = ({ steps }: { steps: AiRecipeStep[] }) => {
  const sortedSteps = [...steps].sort((a, b) => a.order - b.order);

  return (
    <View style={styles.sectionContainer}>
      <View style={styles.sectionHeader}>
        <Ionicons name="restaurant-outline" size={22} color="#FF7A18" />
        <Text style={styles.sectionTitle}>Cách làm</Text>
        <Text style={styles.stepCount}>{steps.length} bước</Text>
      </View>

      <View style={styles.stepsContainer}>
        {sortedSteps.map((step, index) => (
          <View key={step.order} style={styles.stepItem}>
            <View style={styles.stepNumberContainer}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{step.order}</Text>
              </View>
              {index < sortedSteps.length - 1 && <View style={styles.stepLine} />}
            </View>

            <View style={styles.stepContent}>
              <Text style={styles.stepDescription}>{step.description}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

export default function AiRecipeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ ingredients?: string; options?: string }>();
  const { user, isAuthenticated } = useAuth();
  
  const [ingredients, setIngredients] = useState<string[]>([]);
  const aiRecipe = useAiRecipe();

  // Parse ingredients from params
  useEffect(() => {
    if (params.ingredients) {
      try {
        const parsed = JSON.parse(params.ingredients) as string[];
        if (Array.isArray(parsed) && parsed.length >= 2) {
          setIngredients(parsed);
          aiRecipe.setIngredients(parsed);
        }
      } catch (e) {
        console.error('Failed to parse ingredients:', e);
      }
    }
  }, [params.ingredients]);

  // Auto-generate on mount (use non-streaming for better React Native compatibility)
  useEffect(() => {
    if (ingredients.length >= 2 && !aiRecipe.isGenerating && !aiRecipe.recipe) {
      // Try streaming first, will fallback to non-streaming if not supported
      aiRecipe.generate(true);
    }
  }, [ingredients.length]);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  const handleGenerateAnother = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (aiRecipe.sessionId) {
      aiRecipe.generateVariation(aiRecipe.sessionId);
    } else {
      aiRecipe.generate(true);
    }
  };

  const handleSaveToFavorites = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (!isAuthenticated || !user) {
      Alert.alert(
        'Đăng nhập yêu cầu',
        'Vui lòng đăng nhập để lưu công thức vào yêu thích',
        [
          { text: 'Hủy', style: 'cancel' },
          {
            text: 'Đăng nhập',
            onPress: () => router.push('/auth/login'),
          },
        ]
      );
      return;
    }
    // TODO: Implement save AI recipe to favorites
    Alert.alert('Thông báo', 'Tính năng lưu công thức AI đang được phát triển');
  };

  const handleShare = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // TODO: Implement share functionality
    Alert.alert('Thông báo', 'Tính năng chia sẻ đang được phát triển');
  };

  const handleReport = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      'Báo cáo công thức',
      'Bạn có muốn báo cáo công thức này không phù hợp không?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Báo cáo',
          style: 'destructive',
          onPress: () => {
            // TODO: Implement report functionality
            Alert.alert('Cảm ơn', 'Báo cáo của bạn đã được gửi. Chúng tôi sẽ xem xét.');
          },
        },
      ]
    );
  };

  const handleEditAndSubmit = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    if (!isAuthenticated || !user) {
      Alert.alert(
        'Đăng nhập yêu cầu',
        'Vui lòng đăng nhập để chỉnh sửa và gửi công thức cho admin duyệt',
        [
          { text: 'Hủy', style: 'cancel' },
          {
            text: 'Đăng nhập',
            onPress: () => router.push('/auth/login'),
          },
        ]
      );
      return;
    }

    if (!aiRecipe.recipe) {
      Alert.alert('Lỗi', 'Không có dữ liệu công thức để chỉnh sửa');
      return;
    }

    // Navigate to edit screen with recipe data
    router.push({
      pathname: '/edit-ai-recipe',
      params: {
        recipe: JSON.stringify(aiRecipe.recipe),
      },
    });
  };

  const formatTime = (minutes: number): string => {
    if (minutes < 60) return `${minutes} phút`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours} giờ`;
  };

  const getDifficultyText = (difficulty?: string): string => {
    switch (difficulty) {
      case 'EASY':
        return 'Dễ';
      case 'MEDIUM':
        return 'Trung bình';
      case 'HARD':
        return 'Khó';
      default:
        return 'Trung bình';
    }
  };

  // Loading/Generating State
  if (aiRecipe.isGenerating || (!aiRecipe.recipe && !aiRecipe.error)) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#2F4858" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>AI đang tạo công thức</Text>
          <View style={styles.backButton} />
        </View>

        {/* Progress */}
        <View style={styles.progressContainer}>
          <View style={styles.progressIconContainer}>
            <Ionicons name="sparkles" size={64} color="#FF7A18" />
          </View>
          <Text style={styles.progressTitle}>AI đang tạo công thức cho bạn...</Text>
          <Text style={styles.progressMessage}>{aiRecipe.progressMessage || 'Đang xử lý...'}</Text>

          {/* Progress Bar */}
          <View style={styles.progressBarContainer}>
            <View style={styles.progressBarBackground}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${aiRecipe.progress}%` },
                ]}
              />
            </View>
            <Text style={styles.progressPercent}>{aiRecipe.progress}%</Text>
          </View>

          <ActivityIndicator size="large" color="#FF7A18" style={styles.loader} />
        </View>
      </SafeAreaView>
    );
  }

  // Error State
  if (aiRecipe.error) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#2F4858" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Lỗi</Text>
          <View style={styles.backButton} />
        </View>

        <View style={styles.errorContainer}>
          <View style={styles.errorIconContainer}>
            <Ionicons name="warning-outline" size={64} color="#EF4444" />
          </View>
          <Text style={styles.errorTitle}>Đã xảy ra lỗi</Text>
          <Text style={styles.errorMessage}>{aiRecipe.error}</Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => {
              aiRecipe.clearError();
              aiRecipe.generate(true);
            }}
          >
            <Text style={styles.retryButtonText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Success State - Show Recipe
  if (!aiRecipe.recipe) {
    return null;
  }

  const recipe = aiRecipe.recipe.recipe;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#2F4858" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Công thức AI</Text>
        <View style={styles.backButton} />
      </View>

      {/* Warnings */}
      {aiRecipe.warnings && aiRecipe.warnings.length > 0 && (
        <View style={styles.warningBanner}>
          <Ionicons name="information-circle-outline" size={20} color="#F59E0B" />
          <Text style={styles.warningText}>
            {aiRecipe.warnings[0]}
          </Text>
        </View>
      )}

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Recipe Header */}
        <View style={styles.recipeHeader}>
          <View style={styles.recipeTitleContainer}>
            <View style={styles.aiBadge}>
              <Ionicons name="sparkles" size={16} color="#FF7A18" />
              <Text style={styles.aiBadgeText}>AI Generated</Text>
            </View>
            <Text style={styles.recipeTitle}>{recipe.title}</Text>
            {recipe.description && (
              <Text style={styles.recipeDescription}>{recipe.description}</Text>
            )}
          </View>

          {/* Recipe Meta */}
          <View style={styles.recipeMeta}>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={18} color="#6C7483" />
              <Text style={styles.metaText}>{formatTime(recipe.cookingTime)}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="restaurant-outline" size={18} color="#6C7483" />
              <Text style={styles.metaText}>{getDifficultyText(recipe.difficulty)}</Text>
            </View>
            {recipe.dietaryPreference && (
              <View style={styles.metaItem}>
                <Ionicons name="leaf-outline" size={18} color="#6C7483" />
                <Text style={styles.metaText}>{recipe.dietaryPreference}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Ingredients */}
        <AiIngredientsList ingredients={recipe.ingredients} servings={recipe.servings} />

        {/* Steps */}
        <AiCookingSteps steps={recipe.steps} />

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <Pressable
            style={[styles.actionButton, styles.actionButtonPrimary]}
            onPress={handleEditAndSubmit}
            android_ripple={{ color: '#FFE4D6' }}
          >
            <Ionicons name="create-outline" size={20} color="#ffffff" />
            <Text style={[styles.actionButtonText, styles.actionButtonTextPrimary]}>
              Chỉnh sửa và gửi duyệt
            </Text>
          </Pressable>

          <Pressable
            style={styles.actionButton}
            onPress={handleSaveToFavorites}
            android_ripple={{ color: '#FFE4D6' }}
          >
            <Ionicons name="heart-outline" size={20} color="#FF7A18" />
            <Text style={styles.actionButtonText}>Lưu yêu thích</Text>
          </Pressable>

          <Pressable
            style={styles.actionButton}
            onPress={handleShare}
            android_ripple={{ color: '#FFE4D6' }}
          >
            <Ionicons name="share-outline" size={20} color="#FF7A18" />
            <Text style={styles.actionButtonText}>Chia sẻ</Text>
          </Pressable>

          <Pressable
            style={styles.actionButton}
            onPress={handleGenerateAnother}
            android_ripple={{ color: '#FFE4D6' }}
          >
            <Ionicons name="refresh-outline" size={20} color="#FF7A18" />
            <Text style={styles.actionButtonText}>Tạo biến thể</Text>
          </Pressable>

          <Pressable
            style={[styles.actionButton, styles.actionButtonDanger]}
            onPress={handleReport}
            android_ripple={{ color: '#FEE2E2' }}
          >
            <Ionicons name="flag-outline" size={20} color="#EF4444" />
            <Text style={[styles.actionButtonText, styles.actionButtonTextDanger]}>
              Báo cáo
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF6EF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2F4858',
  },
  progressContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  progressIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#FFE4D6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  progressTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2F4858',
    marginBottom: 8,
    textAlign: 'center',
  },
  progressMessage: {
    fontSize: 15,
    color: '#6C7483',
    textAlign: 'center',
    marginBottom: 24,
  },
  progressBarContainer: {
    width: '100%',
    marginBottom: 24,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: '#FFE0C8',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#FF7A18',
    borderRadius: 4,
  },
  progressPercent: {
    fontSize: 14,
    color: '#6C7483',
    textAlign: 'center',
    marginTop: 8,
  },
  loader: {
    marginTop: 16,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  errorIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2F4858',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 15,
    color: '#6C7483',
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#FF7A18',
    borderRadius: 18,
    paddingHorizontal: 32,
    paddingVertical: 14,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    marginHorizontal: 16,
    marginTop: 8,
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    color: '#92400E',
    lineHeight: 20,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  recipeHeader: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#FF7A18',
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.1,
    shadowRadius: 30,
    elevation: 8,
  },
  recipeTitleContainer: {
    marginBottom: 16,
  },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#FFE4D6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    gap: 6,
    marginBottom: 12,
  },
  aiBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FF7A18',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  recipeTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#2F4858',
    marginBottom: 8,
  },
  recipeDescription: {
    fontSize: 15,
    color: '#6C7483',
    lineHeight: 22,
  },
  recipeMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#FFE0C8',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF9F4',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  metaText: {
    fontSize: 14,
    color: '#6C7483',
    fontWeight: '500',
  },
  sectionContainer: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#FF7A18',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#FFE0C8',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2F4858',
  },
  servingsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFF9F4',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  servingsText: {
    fontSize: 13,
    color: '#6C7483',
    fontWeight: '500',
  },
  stepCount: {
    fontSize: 13,
    color: '#6C7483',
  },
  list: {
    gap: 12,
  },
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bulletPoint: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF7A18',
    marginTop: 6,
    marginRight: 12,
  },
  ingredientInfo: {
    flex: 1,
  },
  ingredientName: {
    fontSize: 15,
    color: '#2F2D2F',
    fontWeight: '500',
  },
  ingredientQuantity: {
    fontSize: 14,
    color: '#6C7483',
    fontWeight: '600',
    minWidth: 80,
    textAlign: 'right',
  },
  stepsContainer: {
    gap: 0,
  },
  stepItem: {
    flexDirection: 'row',
  },
  stepNumberContainer: {
    alignItems: 'center',
    marginRight: 16,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FF7A18',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  stepLine: {
    flex: 1,
    width: 2,
    backgroundColor: '#FFE0C8',
    marginVertical: 8,
    minHeight: 20,
  },
  stepContent: {
    flex: 1,
    paddingBottom: 20,
  },
  stepDescription: {
    fontSize: 15,
    color: '#2F2D2F',
    lineHeight: 22,
  },
  actionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginHorizontal: 16,
    marginTop: 24,
  },
  actionButton: {
    flex: 1,
    minWidth: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#FFE0C8',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  actionButtonPrimary: {
    backgroundColor: '#FF7A18',
    borderColor: '#FF7A18',
    shadowColor: '#FF7A18',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
  actionButtonDanger: {
    borderColor: '#FECACA',
  },
  actionButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FF7A18',
  },
  actionButtonTextPrimary: {
    color: '#ffffff',
  },
  actionButtonTextDanger: {
    color: '#EF4444',
  },
});

