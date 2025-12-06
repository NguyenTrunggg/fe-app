/**
 * SearchEmptyState - Trạng thái khi không có kết quả hoặc chưa tìm kiếm
 */

import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

type EmptyStateType = 'no-ingredients' | 'no-results' | 'error' | 'suggest-ai';

interface SearchEmptyStateProps {
  type: EmptyStateType;
  message?: string;
  onActionPress?: () => void;
  actionLabel?: string;
  suggestions?: string[];
  onSuggestionPress?: (suggestion: string) => void;
}

const stateConfig: Record<
  EmptyStateType,
  { icon: keyof typeof Ionicons.glyphMap; title: string; color: string }
> = {
  'no-ingredients': {
    icon: 'leaf-outline',
    title: 'Chưa có nguyên liệu',
    color: '#FF7A18',
  },
  'no-results': {
    icon: 'search-outline',
    title: 'Không tìm thấy kết quả',
    color: '#6C7483',
  },
  error: {
    icon: 'warning-outline',
    title: 'Đã xảy ra lỗi',
    color: '#EF4444',
  },
  'suggest-ai': {
    icon: 'sparkles',
    title: 'Không có công thức phù hợp',
    color: '#FF7A18',
  },
};

export const SearchEmptyState = memo(
  ({
    type,
    message,
    onActionPress,
    actionLabel,
    suggestions = [],
    onSuggestionPress,
  }: SearchEmptyStateProps) => {
    const config = stateConfig[type];
    const safeSuggestions = Array.isArray(suggestions) ? suggestions : [];

    const handleActionPress = () => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onActionPress?.();
    };

    const handleSuggestionPress = (suggestion: string) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onSuggestionPress?.(suggestion);
    };

    return (
      <View style={styles.container}>
        <View style={[styles.iconContainer, { backgroundColor: `${config.color}15` }]}>
          <Ionicons name={config.icon} size={48} color={config.color} />
        </View>

        <Text style={styles.title}>{config.title}</Text>

        {message && <Text style={styles.message}>{message}</Text>}

        {/* Suggestions for ingredient search */}
        {safeSuggestions.length > 0 && (
          <View style={styles.suggestionsContainer}>
            <Text style={styles.suggestionsLabel}>Thử thêm nguyên liệu:</Text>
            <View style={styles.suggestionsRow}>
              {safeSuggestions.slice(0, 4).map((suggestion, index) => (
                <Pressable
                  key={`${suggestion}-${index}`}
                  onPress={() => handleSuggestionPress(suggestion)}
                  style={({ pressed }) => [
                    styles.suggestionChip,
                    pressed && styles.suggestionChipPressed,
                  ]}
                >
                  <Text style={styles.suggestionText}>{suggestion}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* Action button */}
        {onActionPress && actionLabel && (
          <Pressable
            onPress={handleActionPress}
            style={({ pressed }) => [
              styles.actionButton,
              type === 'suggest-ai' && styles.actionButtonAi,
              pressed && styles.actionButtonPressed,
            ]}
          >
            {type === 'suggest-ai' && (
              <Ionicons name="sparkles" size={18} color="#ffffff" style={styles.actionIcon} />
            )}
            <Text style={styles.actionText}>{actionLabel}</Text>
          </Pressable>
        )}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 40,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2F4858',
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontSize: 15,
    color: '#6C7483',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  suggestionsContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  suggestionsLabel: {
    fontSize: 13,
    color: '#6C7483',
    marginBottom: 10,
  },
  suggestionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  suggestionChip: {
    backgroundColor: '#FFF9F4',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#FFE0C8',
  },
  suggestionChipPressed: {
    backgroundColor: '#FFE0C8',
  },
  suggestionText: {
    fontSize: 14,
    color: '#2F4858',
    fontWeight: '500',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2F4858',
    borderRadius: 14,
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  actionButtonAi: {
    backgroundColor: '#FF7A18',
    shadowColor: '#FF7A18',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
  actionButtonPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  actionIcon: {
    marginRight: 8,
  },
  actionText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
  },
});

