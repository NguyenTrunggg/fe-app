import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface FavoritesHeaderProps {
  totalFavorites: number;
  recentViewed?: number;
  unviewed?: number;
}

export const FavoritesHeader = ({ totalFavorites, recentViewed = 0, unviewed = 0 }: FavoritesHeaderProps) => {
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Công thức yêu thích</Text>
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <Ionicons name="heart" size={20} color="#FF3B30" />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statValue}>{totalFavorites}</Text>
            <Text style={styles.statLabel}>Tổng số</Text>
          </View>
        </View>

        {recentViewed > 0 && (
          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, styles.recentIcon]}>
              <Ionicons name="time" size={20} color="#007AFF" />
            </View>
            <View style={styles.statContent}>
              <Text style={styles.statValue}>{recentViewed}</Text>
              <Text style={styles.statLabel}>Đã xem</Text>
            </View>
          </View>
        )}

        {unviewed > 0 && (
          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, styles.unviewedIcon]}>
              <Ionicons name="eye-outline" size={20} color="#FF9500" />
            </View>
            <View style={styles.statContent}>
              <Text style={styles.statValue}>{unviewed}</Text>
              <Text style={styles.statLabel}>Chưa xem</Text>
            </View>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5E5',
  },
  headerRow: {
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#2F4858',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9F4',
    padding: 12,
    borderRadius: 12,
    gap: 10,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFE4D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentIcon: {
    backgroundColor: '#E3F2FD',
  },
  unviewedIcon: {
    backgroundColor: '#FFF3E0',
  },
  statContent: {
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2F4858',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#6C7483',
    fontWeight: '500',
  },
});

