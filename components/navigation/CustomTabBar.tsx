import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useAuth } from '@/contexts/AuthContext';

type TabIconName = 'home' | 'search' | 'add' | 'heart' | 'person';

interface TabConfig {
  name: string;
  icon: TabIconName;
  filledIcon: keyof typeof Ionicons.glyphMap;
  outlineIcon: keyof typeof Ionicons.glyphMap;
  hasNotification?: boolean;
}

const TAB_CONFIG: TabConfig[] = [
  { name: 'index', icon: 'home', filledIcon: 'home', outlineIcon: 'home-outline' },
  { name: 'explore', icon: 'search', filledIcon: 'search', outlineIcon: 'search-outline' },
  { name: 'create', icon: 'add', filledIcon: 'add', outlineIcon: 'add' },
  { name: 'favorites', icon: 'heart', filledIcon: 'heart', outlineIcon: 'heart-outline' },
  { name: 'profile', icon: 'person', filledIcon: 'person', outlineIcon: 'person-outline' },
];

interface CustomTabBarProps extends BottomTabBarProps {
  notificationCount?: number;
}

export const CustomTabBar = ({ state, navigation }: CustomTabBarProps) => {
  const insets = useSafeAreaInsets();
  const { isAuthenticated } = useAuth();

  const handlePress = (routeName: string, isFocused: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (!isFocused) {
      // Nếu là tab create, kiểm tra đăng nhập trước
      if (routeName === 'create') {
        if (isAuthenticated) {
          router.push('/create-recipe');
        } else {
          // Nếu chưa đăng nhập, redirect đến login
          router.push('/(auth)/login');
        }
      } else {
        navigation.navigate(routeName);
      }
    }
  };

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      <View style={styles.tabBar}>
        {TAB_CONFIG.map((tab, index) => {
          const isFocused = state.index === index;
          const isCreateTab = tab.name === 'create';

          return (
            <TouchableOpacity
              key={tab.name}
              style={[styles.tabItem, isCreateTab && styles.createTabItem]}
              onPress={() => handlePress(tab.name, isFocused)}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={tab.name}
            >
              {isCreateTab ? (
                // Create Button với container đặc biệt
                <View style={styles.createButton}>
                  <Ionicons name="add" size={28} color="#999" />
                </View>
              ) : (
                // Tab thường với filled/outline states
                <View style={styles.iconContainer}>
                  <Ionicons
                    name={isFocused ? tab.filledIcon : tab.outlineIcon}
                    size={26}
                    color={isFocused ? '#000' : '#999'}
                  />
                  {/* Notification Badge */}
                  {tab.hasNotification && (
                    <View style={styles.notificationBadge} />
                  )}
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E5E5E5',
  },
  tabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 8,
    paddingHorizontal: 16,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  createTabItem: {
    // Create tab không cần thêm style đặc biệt cho container
  },
  iconContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  createButton: {
    width: 52,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationBadge: {
    position: 'absolute',
    top: -2,
    right: -6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF3B30',
  },
});

