import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Pressable, Platform } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { PostActionBar } from './PostActionBar';
import type { RecipeFeedItem } from '@/types/recipe.types';
import { getImageUrl } from '@/services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const IMAGE_WIDTH = SCREEN_WIDTH - 32 - 52 - 12; // padding - avatar - gap

// Re-export RecipeFeedItem as RecipePost for backward compatibility
export type RecipePost = RecipeFeedItem;

interface RecipePostCardProps {
  post: RecipeFeedItem;
  onAvatarPress?: () => void;
  onFollowPress?: () => void;
  onPostPress?: () => void;
  onLikePress?: () => void;
  onCommentPress?: () => void;
  onRepostPress?: () => void;
  onSharePress?: () => void;
  onMorePress?: () => void;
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

const formatTime = (minutes: number): string => {
  if (minutes < 60) return `${minutes} phút`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours} giờ`;
};

export const RecipePostCard = ({
  post,
  onAvatarPress,
  onFollowPress,
  onPostPress,
  onLikePress,
  onCommentPress,
  onRepostPress,
  onSharePress,
  onMorePress,
}: RecipePostCardProps) => {
  const handleFollowPress = (e?: any) => {
    // Prevent event bubbling to parent TouchableOpacity on web
    if (Platform.OS === 'web' && e) {
      e.stopPropagation();
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onFollowPress?.();
  };

  const handleAvatarPress = (e?: any) => {
    // Prevent event bubbling to parent TouchableOpacity on web
    if (Platform.OS === 'web' && e) {
      e.stopPropagation();
    }
    onAvatarPress?.();
  };

  const handleMorePress = (e?: any) => {
    // Prevent event bubbling to parent TouchableOpacity on web
    if (Platform.OS === 'web' && e) {
      e.stopPropagation();
    }
    onMorePress?.();
  };

  // Get proper image URLs
  const avatarUrl = getImageUrl(post.author.avatar);
  const postImageUrl = getImageUrl(post.image);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        pressed && Platform.OS !== 'web' && styles.pressedContainer,
      ]}
      onPress={onPostPress}
      accessibilityRole="button"
    >
      {/* Left Column - Avatar */}
      <View style={styles.avatarColumn}>
        <Pressable onPress={handleAvatarPress} style={styles.avatarContainer}>
          <Image
            source={{ uri: avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100' }}
            style={styles.avatar}
            contentFit="cover"
            transition={200}
          />
          {/* Follow Button Badge */}
          {!post.author.isFollowing && (
            <Pressable
              style={({ pressed }) => [
                styles.followBadge,
                pressed && Platform.OS !== 'web' && styles.pressedBadge,
              ]}
              onPress={handleFollowPress}
              accessibilityRole="button"
              accessibilityLabel="Follow"
            >
              <Ionicons name="add" size={14} color="#fff" />
            </Pressable>
          )}
        </Pressable>
        {/* Vertical Line */}
        <View style={styles.verticalLine} />
      </View>

      {/* Right Column - Content */}
      <View style={styles.contentColumn}>
        {/* Header Row */}
        <View style={styles.headerRow}>
          <View style={styles.authorInfo}>
            <Text style={styles.authorName} numberOfLines={1}>
              {post.author.name}
            </Text>
            <Text style={styles.timeAgo}>{post.timeAgo}</Text>
          </View>
          <Pressable
            style={({ pressed }) => [
              styles.moreButton,
              pressed && Platform.OS !== 'web' && styles.pressedButton,
            ]}
            onPress={handleMorePress}
            accessibilityRole="button"
            accessibilityLabel="More options"
          >
            <Ionicons name="ellipsis-horizontal" size={18} color="#666" />
          </Pressable>
        </View>

        {/* Title */}
        <Text style={styles.title} numberOfLines={2}>
          {post.title}
        </Text>

        {/* Description - Truncated */}
        {post.description ? (
          <Text style={styles.description} numberOfLines={2}>
            {post.description}
          </Text>
        ) : null}

        {/* Recipe Meta Pills */}
        <View style={styles.metaRow}>
          <View style={styles.metaPill}>
            <Ionicons name="time-outline" size={12} color="#666" />
            <Text style={styles.metaText}>{formatTime(post.totalTime)}</Text>
          </View>
          <View style={styles.metaPill}>
            <Ionicons name="speedometer-outline" size={12} color="#666" />
            <Text style={styles.metaText}>{getDifficultyLabel(post.difficulty)}</Text>
          </View>
          {post.averageRating > 0 && (
            <View style={styles.metaPill}>
              <Ionicons name="star" size={12} color="#FFB800" />
              <Text style={styles.metaText}>{post.averageRating.toFixed(1)}</Text>
            </View>
          )}
        </View>

        {/* Single Image */}
        {postImageUrl && (
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: postImageUrl }}
              style={styles.postImage}
              contentFit="cover"
              transition={300}
            />
          </View>
        )}

        {/* Action Bar */}
        <PostActionBar
          likes={post.likes}
          comments={post.comments}
          reposts={post.reposts}
          shares={post.shares}
          isLiked={post.isLiked}
          onLikePress={onLikePress}
          onCommentPress={onCommentPress}
          onRepostPress={onRepostPress}
          onSharePress={onSharePress}
        />
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5E5',
  },
  pressedContainer: {
    opacity: 0.9,
  },
  pressedBadge: {
    opacity: 0.7,
  },
  pressedButton: {
    opacity: 0.7,
  },
  avatarColumn: {
    alignItems: 'center',
    marginRight: 12,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  followBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  verticalLine: {
    flex: 1,
    width: 2,
    backgroundColor: '#E5E5E5',
    marginTop: 8,
    borderRadius: 1,
    minHeight: 20,
  },
  contentColumn: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  authorName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000',
  },
  timeAgo: {
    fontSize: 14,
    color: '#999',
  },
  moreButton: {
    padding: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
    lineHeight: 22,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    color: '#666',
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  metaText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  imageContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 4,
  },
  postImage: {
    width: IMAGE_WIDTH,
    height: IMAGE_WIDTH * 0.65,
    backgroundColor: '#f0f0f0',
  },
});
