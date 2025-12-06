import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { FavoriteListParams } from '@/types/social.types';

interface FavoritesFiltersProps {
  filters: FavoriteListParams;
  onFilterChange: (filters: FavoriteListParams) => void;
  onSearchPress?: () => void;
}

const SORT_OPTIONS: Array<{ value: FavoriteListParams['sortBy']; label: string }> = [
  { value: 'recent', label: 'Mới nhất' },
  { value: 'name', label: 'Tên A-Z' },
  { value: 'rating', label: 'Đánh giá' },
  { value: 'time', label: 'Thời gian' },
];

const DIFFICULTY_OPTIONS: Array<{ value: FavoriteListParams['difficulty']; label: string }> = [
  { value: 'EASY', label: 'Dễ' },
  { value: 'MEDIUM', label: 'Trung bình' },
  { value: 'HARD', label: 'Khó' },
];

export const FavoritesFilters = ({ filters, onFilterChange, onSearchPress }: FavoritesFiltersProps) => {
  const handleSortChange = (sortBy: FavoriteListParams['sortBy']) => {
    onFilterChange({ ...filters, sortBy, page: 1 });
  };

  const handleDifficultyChange = (difficulty: FavoriteListParams['difficulty']) => {
    onFilterChange({
      ...filters,
      difficulty: filters.difficulty === difficulty ? undefined : difficulty,
      page: 1,
    });
  };

  const clearFilters = () => {
    onFilterChange({ page: 1, limit: filters.limit || 20 });
  };

  const hasActiveFilters = !!filters.difficulty || filters.sortBy !== 'recent';

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      {onSearchPress && (
        <TouchableOpacity style={styles.searchBar} onPress={onSearchPress} accessibilityRole="button">
          <Ionicons name="search-outline" size={20} color="#999" />
          <Text style={styles.searchPlaceholder}>
            {filters.search || 'Tìm kiếm trong yêu thích...'}
          </Text>
        </TouchableOpacity>
      )}

      {/* Filters Row */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersRow}
      >
        {/* Sort Options */}
        <View style={styles.filterGroup}>
          <Text style={styles.filterLabel}>Sắp xếp:</Text>
          {SORT_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.filterChip,
                filters.sortBy === option.value && styles.filterChipActive,
              ]}
              onPress={() => handleSortChange(option.value)}
              accessibilityRole="button"
            >
              <Text
                style={[
                  styles.filterChipText,
                  filters.sortBy === option.value && styles.filterChipTextActive,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Difficulty Filter */}
        <View style={styles.filterGroup}>
          <Text style={styles.filterLabel}>Độ khó:</Text>
          {DIFFICULTY_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.filterChip,
                filters.difficulty === option.value && styles.filterChipActive,
              ]}
              onPress={() => handleDifficultyChange(option.value)}
              accessibilityRole="button"
            >
              <Text
                style={[
                  styles.filterChipText,
                  filters.difficulty === option.value && styles.filterChipTextActive,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={clearFilters}
            accessibilityRole="button"
          >
            <Ionicons name="close-circle" size={16} color="#666" />
            <Text style={styles.clearButtonText}>Xóa bộ lọc</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5E5',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9F4',
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
    gap: 8,
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 14,
    color: '#999',
  },
  filtersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 12,
  },
  filterGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    marginRight: 4,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  filterChipActive: {
    backgroundColor: '#FFE4D6',
    borderColor: '#FF7A18',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
  },
  filterChipTextActive: {
    color: '#FF7A18',
    fontWeight: '600',
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
  },
  clearButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
  },
});

