import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

interface FeedHeaderProps {
  onMenuPress?: () => void;
  onSearchPress?: () => void;
}

export const FeedHeader = ({ onMenuPress, onSearchPress }: FeedHeaderProps) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      {/* Menu Button - Left */}
      <TouchableOpacity 
        style={styles.iconButton} 
        onPress={onMenuPress}
        accessibilityRole="button"
        accessibilityLabel="Menu"
      >
        <Ionicons name="menu-outline" size={26} color="#000" />
      </TouchableOpacity>

      {/* App Name - Center */}
      <View style={styles.logoContainer}>
        <View style={styles.titleContainer}>
          <Text style={styles.logoTextPrimary}>Trợ lý</Text>
          <Text style={styles.logoTextAccent}>bếp Việt</Text>
        </View>
      </View>

      {/* Search Button (Icon chảo) - Right */}
      <TouchableOpacity 
        style={styles.searchButton} 
        onPress={onSearchPress}
        accessibilityRole="button"
        accessibilityLabel="Tìm kiếm theo nguyên liệu"
      >
        <Text style={styles.searchIcon}>🍳</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: '#fff',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5E5',
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  logoTextPrimary: {
    fontSize: 17,
    fontWeight: '600',
    color: '#333',
    letterSpacing: -0.3,
  },
  logoTextAccent: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FF6B00',
    letterSpacing: -0.3,
  },
  searchButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFF3E0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchIcon: {
    fontSize: 20,
  },
});
