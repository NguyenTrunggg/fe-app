import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface PostActionBarProps {
  likes: number;
  comments: number;
  reposts: number;
  shares: number;
  isLiked?: boolean;
  onLikePress?: () => void;
  onCommentPress?: () => void;
  onRepostPress?: () => void;
  onSharePress?: () => void;
}

export const PostActionBar = ({
  likes,
  comments,
  reposts,
  shares,
  isLiked = false,
  onLikePress,
  onCommentPress,
  onRepostPress,
  onSharePress,
}: PostActionBarProps) => {
  const handlePress = (callback?: () => void, e?: any) => {
    // Prevent event bubbling to parent Pressable on web
    if (Platform.OS === 'web' && e) {
      e.stopPropagation();
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    callback?.();
  };

  const formatCount = (count: number): string => {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}k`;
    }
    return count.toString();
  };

  return (
    <View style={styles.container}>
      {/* Like */}
      <Pressable
        style={({ pressed }) => [
          styles.actionButton,
          pressed && Platform.OS !== 'web' && styles.pressedButton,
        ]}
        onPress={(e) => handlePress(onLikePress, e)}
        accessibilityRole="button"
        accessibilityLabel={`Like, ${likes} likes`}
      >
        <Ionicons
          name={isLiked ? 'heart' : 'heart-outline'}
          size={22}
          color={isLiked ? '#FF3B30' : '#000'}
        />
        <Text style={[styles.actionText, isLiked && styles.likedText]}>
          {formatCount(likes)}
        </Text>
      </Pressable>

      {/* Comment */}
      <Pressable
        style={({ pressed }) => [
          styles.actionButton,
          pressed && Platform.OS !== 'web' && styles.pressedButton,
        ]}
        onPress={(e) => handlePress(onCommentPress, e)}
        accessibilityRole="button"
        accessibilityLabel={`Comment, ${comments} comments`}
      >
        <Ionicons name="chatbubble-outline" size={20} color="#000" />
        <Text style={styles.actionText}>{formatCount(comments)}</Text>
      </Pressable>

      {/* Repost */}
      <Pressable
        style={({ pressed }) => [
          styles.actionButton,
          pressed && Platform.OS !== 'web' && styles.pressedButton,
        ]}
        onPress={(e) => handlePress(onRepostPress, e)}
        accessibilityRole="button"
        accessibilityLabel={`Repost, ${reposts} reposts`}
      >
        <Ionicons name="repeat-outline" size={22} color="#000" />
        <Text style={styles.actionText}>{formatCount(reposts)}</Text>
      </Pressable>

      {/* Share */}
      <Pressable
        style={({ pressed }) => [
          styles.actionButton,
          pressed && Platform.OS !== 'web' && styles.pressedButton,
        ]}
        onPress={(e) => handlePress(onSharePress, e)}
        accessibilityRole="button"
        accessibilityLabel={`Share, ${shares} shares`}
      >
        <Ionicons name="paper-plane-outline" size={20} color="#000" />
        <Text style={styles.actionText}>{formatCount(shares)}</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    paddingTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  actionText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '400',
  },
  likedText: {
    color: '#FF3B30',
  },
  pressedButton: {
    opacity: 0.7,
  },
});

