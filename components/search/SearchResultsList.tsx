/**
 * SearchResultsList - Hiển thị kết quả tìm kiếm với FlashList
 */

import { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { RecipeItem } from '@/types/recipe.types';
import { IngredientSearchSummary, SearchMeta } from '@/types/search.types';
import { getImageUrl } from '@/services/api';

interface SearchResultsListProps {
  results: RecipeItem[];
  meta?: SearchMeta | null;
  summary?: IngredientSearchSummary | null;
  ListHeaderComponent?: React.ReactElement;
  onEndReached?: () => void;
  isLoadingMore?: boolean;
}

interface ResultCardProps {
  item: RecipeItem;
  onPress: () => void;
}

const getDifficultyLabel = (difficulty: RecipeItem['difficulty']) => {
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

const getDifficultyColor = (difficulty: RecipeItem['difficulty']) => {
  switch (difficulty) {
    case 'EASY':
      return '#22C55E';
    case 'MEDIUM':
      return '#F59E0B';
    case 'HARD':
      return '#EF4444';
    default:
      return '#6C7483';
  }
};

const formatTime = (minutes: number) => {
  if (minutes < 60) return `${minutes} phút`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}p` : `${hours} giờ`;
};

const ResultCard = memo(({ item, onPress }: ResultCardProps) => {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  // Get proper image URL with server base
  const imageUri = getImageUrl(item.image);

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      accessibilityRole="button"
    >
      {/* Image */}
      <View style={styles.imageContainer}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.image} contentFit="cover" />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Ionicons name="restaurant-outline" size={32} color="#B8C1CC" />
          </View>
        )}
        {/* Match Score Badge (UC2.1) */}
        {item.matchScore !== undefined && (
          <View style={styles.matchBadge}>
            <Text style={styles.matchBadgeText}>{Math.round(item.matchScore)}%</Text>
          </View>
        )}
        {/* Priority Badge (UC2.1) */}
        {item.priority === 1 && (
          <View style={styles.priorityBadge}>
            <Ionicons name="checkmark-circle" size={14} color="#22C55E" />
            <Text style={styles.priorityText}>Đủ nguyên liệu</Text>
          </View>
        )}
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Category */}
        {item.category && (
          <Text style={styles.category} numberOfLines={1}>
            {item.category.name}
          </Text>
        )}

        {/* Title */}
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>

        {/* Description */}
        {item.description && (
          <Text style={styles.description} numberOfLines={2}>
            {item.description}
          </Text>
        )}

        {/* Meta Pills */}
        <View style={styles.metaRow}>
          <View style={styles.pill}>
            <Ionicons name="time-outline" size={12} color="#6C7483" />
            <Text style={styles.pillText}>{formatTime(item.totalTime)}</Text>
          </View>
          <View style={[styles.pill, { borderColor: getDifficultyColor(item.difficulty) }]}>
            <Text style={[styles.pillText, { color: getDifficultyColor(item.difficulty) }]}>
              {getDifficultyLabel(item.difficulty)}
            </Text>
          </View>
          {item.averageRating > 0 && (
            <View style={styles.pill}>
              <Ionicons name="star" size={12} color="#F59E0B" />
              <Text style={styles.pillText}>{item.averageRating.toFixed(1)}</Text>
            </View>
          )}
        </View>

        {/* Matched/Missing Ingredients (UC2.1) */}
        {item.matchedIngredients && item.matchedIngredients.length > 0 && (
          <View style={styles.ingredientsRow}>
            <Ionicons name="checkmark" size={12} color="#22C55E" />
            <Text style={styles.ingredientsText} numberOfLines={1}>
              {item.matchedIngredients.slice(0, 3).join(', ')}
              {item.matchedIngredients.length > 3 && ` +${item.matchedIngredients.length - 3}`}
            </Text>
          </View>
        )}
        {item.missingIngredients && item.missingIngredients.length > 0 && (
          <View style={styles.ingredientsRow}>
            <Ionicons name="add" size={12} color="#F59E0B" />
            <Text style={[styles.ingredientsText, { color: '#F59E0B' }]} numberOfLines={1}>
              Cần thêm: {item.missingIngredients.slice(0, 2).join(', ')}
              {item.missingIngredients.length > 2 && ` +${item.missingIngredients.length - 2}`}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
});

export const SearchResultsList = memo(
  ({
    results = [],
    meta,
    summary,
    ListHeaderComponent,
    onEndReached,
    isLoadingMore = false,
  }: SearchResultsListProps) => {
    // Ensure results is always an array
    const safeResults = Array.isArray(results) ? results : [];
    const handleItemPress = useCallback((item: RecipeItem) => {
      router.push(`/recipe/${item.id}`);
    }, []);

    const renderItem = useCallback(
      ({ item }: { item: RecipeItem }) => (
        <ResultCard item={item} onPress={() => handleItemPress(item)} />
      ),
      [handleItemPress]
    );

    const keyExtractor = useCallback((item: RecipeItem) => item.id, []);

    const ListFooter = () => {
      if (isLoadingMore) {
        return (
          <View style={styles.loadingMore}>
            <Text style={styles.loadingMoreText}>Đang tải thêm...</Text>
          </View>
        );
      }
      if (meta && meta.page >= meta.totalPages) {
        return (
          <View style={styles.endOfList}>
            <Text style={styles.endOfListText}>Đã hiển thị tất cả {meta.total} kết quả</Text>
          </View>
        );
      }
      return null;
    };

    const ResultsHeader = () => (
      <View>
        {ListHeaderComponent}
        {/* Summary (UC2.1) */}
        {summary && (
          <View style={styles.summaryContainer}>
            <Text style={styles.summaryText}>
              Tìm thấy <Text style={styles.summaryHighlight}>{summary.totalResults}</Text> công thức
            </Text>
            {meta && (
              <Text style={styles.summaryMeta}>
                ({meta.durationMs}ms{meta.cacheHit ? ' • cached' : ''})
              </Text>
            )}
          </View>
        )}
        {/* Meta without summary (UC2.2) */}
        {!summary && meta && (
          <View style={styles.summaryContainer}>
            <Text style={styles.summaryText}>
              Tìm thấy <Text style={styles.summaryHighlight}>{meta.total}</Text> kết quả
            </Text>
          </View>
        )}
      </View>
    );

    return (
      <View style={styles.container}>
        <FlashList
          data={safeResults}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          estimatedItemSize={180}
          ListHeaderComponent={ResultsHeader}
          ListFooterComponent={ListFooter}
          onEndReached={onEndReached}
          onEndReachedThreshold={0.5}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 100,
  },
  summaryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF9F4',
    borderBottomWidth: 1,
    borderBottomColor: '#FFE0C8',
  },
  summaryText: {
    fontSize: 14,
    color: '#2F4858',
  },
  summaryHighlight: {
    fontWeight: '700',
    color: '#FF7A18',
  },
  summaryMeta: {
    fontSize: 12,
    color: '#6C7483',
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  cardPressed: {
    backgroundColor: '#FAFAFA',
    transform: [{ scale: 0.99 }],
  },
  imageContainer: {
    width: 120,
    height: 140,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#FF7A18',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  matchBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
  },
  priorityBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 4,
    gap: 4,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#22C55E',
  },
  content: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  category: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FF7A18',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2F2D2F',
    lineHeight: 20,
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    color: '#6C7483',
    lineHeight: 18,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 6,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  pillText: {
    fontSize: 11,
    color: '#6C7483',
    fontWeight: '500',
  },
  ingredientsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ingredientsText: {
    fontSize: 11,
    color: '#22C55E',
    flex: 1,
  },
  loadingMore: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  loadingMoreText: {
    fontSize: 13,
    color: '#6C7483',
  },
  endOfList: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  endOfListText: {
    fontSize: 13,
    color: '#B8C1CC',
  },
});

