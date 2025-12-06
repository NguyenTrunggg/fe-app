/**
 * PopularSearches - Hiển thị từ khóa tìm kiếm phổ biến
 */

import { memo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { PopularSearch, SearchHistoryItem } from '@/types/search.types';

interface PopularSearchesProps {
  popularSearches: PopularSearch[];
  searchHistory: SearchHistoryItem[];
  onSelectPopular: (item: PopularSearch) => void;
  onSelectHistory: (item: SearchHistoryItem) => void;
  isLoading?: boolean;
}

interface SearchItemProps {
  keyword: string;
  isTrending?: boolean;
  isHistory?: boolean;
  onPress: () => void;
}

const SearchItem = memo(({ keyword, isTrending, isHistory, onPress }: SearchItemProps) => {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.searchItem,
        pressed && styles.searchItemPressed,
      ]}
      accessibilityRole="button"
    >
      <Ionicons
        name={isHistory ? 'time-outline' : isTrending ? 'trending-up' : 'search-outline'}
        size={16}
        color={isTrending ? '#FF7A18' : '#6C7483'}
        style={styles.searchItemIcon}
      />
      <Text style={styles.searchItemText} numberOfLines={1}>
        {keyword}
      </Text>
      {isTrending && (
        <View style={styles.trendingBadge}>
          <Text style={styles.trendingText}>Hot</Text>
        </View>
      )}
      <Ionicons name="arrow-forward" size={14} color="#B8C1CC" style={styles.arrowIcon} />
    </Pressable>
  );
});

export const PopularSearches = memo(
  ({
    popularSearches = [],
    searchHistory = [],
    onSelectPopular,
    onSelectHistory,
    isLoading = false,
  }: PopularSearchesProps) => {
    if (isLoading) {
      return (
        <View style={styles.container}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#FF7A18" />
          </View>
        </View>
      );
    }

    const hasHistory = Array.isArray(searchHistory) && searchHistory.length > 0;
    const hasPopular = Array.isArray(popularSearches) && popularSearches.length > 0;

    if (!hasHistory && !hasPopular) return null;

    return (
      <View style={styles.container}>
        {/* Search History */}
        {hasHistory && (
          <View style={styles.section}>
            <View style={styles.header}>
              <Ionicons name="time-outline" size={16} color="#6C7483" />
              <Text style={styles.headerText}>Tìm kiếm gần đây</Text>
            </View>
            {searchHistory.slice(0, 5).map((item, index) => (
              <SearchItem
                key={item.id || `history-${index}-${item.keyword}`}
                keyword={item.keyword}
                isHistory
                onPress={() => onSelectHistory(item)}
              />
            ))}
          </View>
        )}

        {/* Popular Searches */}
        {hasPopular && (
          <View style={styles.section}>
            <View style={styles.header}>
              <Ionicons name="flame" size={16} color="#FF7A18" />
              <Text style={styles.headerText}>Tìm kiếm phổ biến</Text>
            </View>
            {popularSearches.slice(0, 8).map((item, index) => (
              <SearchItem
                key={`${item.keyword}-${index}`}
                keyword={item.keyword}
                isTrending={item.trending}
                onPress={() => onSelectPopular(item)}
              />
            ))}
          </View>
        )}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  section: {
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  headerText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2F4858',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  searchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  searchItemPressed: {
    backgroundColor: '#FFF9F4',
    borderColor: '#FFE0C8',
  },
  searchItemIcon: {
    marginRight: 10,
  },
  searchItemText: {
    flex: 1,
    fontSize: 15,
    color: '#2F2D2F',
  },
  trendingBadge: {
    backgroundColor: '#FFEDD5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    marginRight: 8,
  },
  trendingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FF7A18',
  },
  arrowIcon: {
    marginLeft: 4,
  },
});

