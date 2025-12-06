import { View, Text, StyleSheet, TouchableOpacity, Pressable, Platform } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import type { FavoriteListItem } from '@/types/social.types';
import { getImageUrl } from '@/services/api';

interface FavoriteCardProps {
  item: FavoriteListItem;
  onRemovePress?: () => void;
  onSharePress?: () => void;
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
      return '#666';
  }
};

const formatTime = (minutes: number): string => {
  if (minutes < 60) return `${minutes} phút`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours} giờ`;
};

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Hôm nay';
  if (diffDays === 1) return 'Hôm qua';
  if (diffDays < 7) return `${diffDays} ngày trước`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} tuần trước`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} tháng trước`;
  return `${Math.floor(diffDays / 365)} năm trước`;
};

export const FavoriteCard = ({ item, onRemovePress, onSharePress }: FavoriteCardProps) => {
  const router = useRouter();
  const recipe = item.recipe;
  const imageUrl = getImageUrl(recipe.image);

  const handleCardPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/recipe/${recipe.id}`);
  };

  const handleRemovePress = (e?: any) => {
    if (Platform.OS === 'web' && e) {
      e.stopPropagation();
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onRemovePress?.();
  };

  const handleSharePress = (e?: any) => {
    if (Platform.OS === 'web' && e) {
      e.stopPropagation();
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSharePress?.();
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        pressed && Platform.OS !== 'web' && styles.pressedContainer,
      ]}
      onPress={handleCardPress}
      accessibilityRole="button"
    >
      {/* Image */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400' }}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
        {/* Category Badge */}
        {recipe.category && (
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText} numberOfLines={1}>
              {recipe.category.name}
            </Text>
          </View>
        )}
        {/* Remove Button */}
        <TouchableOpacity
          style={styles.removeButton}
          onPress={handleRemovePress}
          accessibilityRole="button"
          accessibilityLabel="Gỡ khỏi yêu thích"
        >
          <Ionicons name="heart" size={20} color="#FF3B30" />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Title */}
        <Text style={styles.title} numberOfLines={2}>
          {recipe.title}
        </Text>

        {/* Meta Info Row */}
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={14} color="#666" />
            <Text style={styles.metaText}>{formatTime(recipe.totalTime)}</Text>
          </View>
          <View style={[styles.metaItem, styles.difficultyBadge]}>
            <View
              style={[
                styles.difficultyDot,
                { backgroundColor: getDifficultyColor(recipe.difficulty) },
              ]}
            />
            <Text style={styles.metaText}>{getDifficultyLabel(recipe.difficulty)}</Text>
          </View>
          {recipe.averageRating > 0 && (
            <View style={styles.metaItem}>
              <Ionicons name="star" size={14} color="#FFB800" />
              <Text style={styles.metaText}>{recipe.averageRating.toFixed(1)}</Text>
            </View>
          )}
        </View>

        {/* Footer Row */}
        <View style={styles.footerRow}>
          <Text style={styles.favoritedAt}>Đã thêm {formatDate(item.favoritedAt)}</Text>
          <TouchableOpacity
            style={styles.shareButton}
            onPress={handleSharePress}
            accessibilityRole="button"
            accessibilityLabel="Chia sẻ"
          >
            <Ionicons name="share-outline" size={16} color="#666" />
          </TouchableOpacity>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#FF7A18',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 2,
  },
  pressedContainer: {
    opacity: 0.9,
    transform: [{ translateY: 1.5 }],
  },
  imageContainer: {
    width: 120,
    height: 120,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f0f0f0',
  },
  categoryBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#fff',
  },
  removeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  content: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2F4858',
    marginBottom: 8,
    lineHeight: 22,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  difficultyBadge: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  difficultyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  favoritedAt: {
    fontSize: 12,
    color: '#999',
  },
  shareButton: {
    padding: 4,
  },
});

