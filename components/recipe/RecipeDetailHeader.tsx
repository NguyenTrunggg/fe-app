import { View, Text, StyleSheet, TouchableOpacity, Dimensions, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { RecipeDetail } from '@/types/recipe.types';
import { getImageUrl } from '@/services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HEADER_HEIGHT = 320;

interface RecipeDetailHeaderProps {
  recipe: RecipeDetail;
  onBackPress: () => void;
  onSharePress?: () => void;
  onFavoritePress?: () => void;
  isFavorite?: boolean;
  isLoadingFavorite?: boolean;
}

const getDifficultyLabel = (difficulty: string): string => {
  switch (difficulty) {
    case 'EASY':
      return 'Dễ';
    case 'MEDIUM':
      return 'Trung bình';
    case 'HARD':
      return 'Khó';
    default:
      return difficulty;
  }
};

const getDifficultyColor = (difficulty: string): string => {
  switch (difficulty) {
    case 'EASY':
      return '#34C759';
    case 'MEDIUM':
      return '#FF9500';
    case 'HARD':
      return '#FF3B30';
    default:
      return '#999';
  }
};

export const RecipeDetailHeader = ({
  recipe,
  onBackPress,
  onSharePress,
  onFavoritePress,
  isFavorite = false,
  isLoadingFavorite = false,
}: RecipeDetailHeaderProps) => {
  const insets = useSafeAreaInsets();
  
  // Get primary image - same logic as Backend getRecipeImage():
  // 1. recipe.image (direct field) - highest priority
  // 2. recipe.images[isPrimary=true] 
  // 3. recipe.images[0] (first image)
  const getPrimaryImage = (): string | undefined => {
    // Priority 1: Direct image field
    if (recipe.image) {
      return recipe.image;
    }
    // Priority 2 & 3: From images array
    if (recipe.images && recipe.images.length > 0) {
      const primary = recipe.images.find((img) => img.isPrimary);
      if (primary?.imageUrl) return primary.imageUrl;
      if (recipe.images[0]?.imageUrl) return recipe.images[0].imageUrl;
    }
    return undefined;
  };
  
  const heroImageUrl = getImageUrl(getPrimaryImage()) || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800';
  const authorAvatarUrl = getImageUrl(recipe.createdBy?.avatar) || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100';

  return (
    <View style={styles.container}>
      {/* Hero Image */}
      <Image
        source={{ uri: heroImageUrl }}
        style={styles.heroImage}
        contentFit="cover"
        transition={300}
      />

      {/* Gradient Overlay */}
      <LinearGradient
        colors={['rgba(0,0,0,0.4)', 'transparent', 'rgba(0,0,0,0.7)']}
        locations={[0, 0.4, 1]}
        style={styles.gradient}
      />

      {/* Top Navigation */}
      <View style={[styles.topNav, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity style={styles.navButton} onPress={onBackPress}>
          <Ionicons name="chevron-back" size={24} color="#fff" />
        </TouchableOpacity>

        <View style={styles.navRight}>
          <TouchableOpacity style={styles.navButton} onPress={onSharePress}>
            <Ionicons name="share-outline" size={22} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.navButton}
            onPress={onFavoritePress}
            disabled={isLoadingFavorite}
          >
            {isLoadingFavorite ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons
                name={isFavorite ? 'heart' : 'heart-outline'}
                size={22}
                color={isFavorite ? '#FF3B30' : '#fff'}
              />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Recipe Info Overlay */}
      <View style={styles.infoOverlay}>
        {/* Category Badge */}
        {recipe.category && (
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{recipe.category.name}</Text>
          </View>
        )}

        {/* Title */}
        <Text style={styles.title} numberOfLines={2}>
          {recipe.title}
        </Text>

        {/* Author */}
        {recipe.createdBy && (
          <View style={styles.authorRow}>
            <Image
              source={{ uri: authorAvatarUrl }}
              style={styles.authorAvatar}
            />
            <Text style={styles.authorName}>bởi {recipe.createdBy.fullName}</Text>
          </View>
        )}

        {/* Stats Row */}
        <View style={styles.statsRow}>
          {/* Rating */}
          <View style={styles.statItem}>
            <Ionicons name="star" size={16} color="#FFB800" />
            <Text style={styles.statText}>
              {recipe.averageRating.toFixed(1)} ({recipe.totalRatings})
            </Text>
          </View>

          {/* Time */}
          <View style={styles.statItem}>
            <Ionicons name="time-outline" size={16} color="#fff" />
            <Text style={styles.statText}>{recipe.totalTime} phút</Text>
          </View>

          {/* Difficulty */}
          <View style={[styles.statItem, styles.difficultyBadge, { backgroundColor: getDifficultyColor(recipe.difficulty) }]}>
            <Text style={styles.difficultyText}>{getDifficultyLabel(recipe.difficulty)}</Text>
          </View>

          {/* Servings */}
          <View style={styles.statItem}>
            <Ionicons name="people-outline" size={16} color="#fff" />
            <Text style={styles.statText}>{recipe.servings} người</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: SCREEN_WIDTH,
    height: HEADER_HEIGHT,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f0f0f0',
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  topNav: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  navButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navRight: {
    flexDirection: 'row',
    gap: 8,
  },
  infoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  categoryText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  authorAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 8,
    backgroundColor: '#fff',
  },
  authorName: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 13,
    color: '#fff',
    fontWeight: '500',
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  difficultyText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
});

