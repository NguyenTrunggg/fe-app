/**
 * SearchTabBar - Tab switching giữa "Nguyên liệu" và "Tên món"
 */

import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

export type SearchTabType = 'ingredients' | 'name';

interface SearchTabBarProps {
  activeTab: SearchTabType;
  onTabChange: (tab: SearchTabType) => void;
}

interface TabItemProps {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  isActive: boolean;
  onPress: () => void;
}

const TabItem = memo(({ label, icon, isActive, onPress }: TabItemProps) => {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.tab,
        isActive && styles.tabActive,
        pressed && styles.tabPressed,
      ]}
    >
      <Ionicons
        name={icon}
        size={18}
        color={isActive ? '#ffffff' : '#2F4858'}
        style={styles.tabIcon}
      />
      <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
});

export const SearchTabBar = memo(({ activeTab, onTabChange }: SearchTabBarProps) => {
  return (
    <View style={styles.container}>
      <View style={styles.tabContainer}>
        <TabItem
          label="Theo nguyên liệu"
          icon="leaf-outline"
          isActive={activeTab === 'ingredients'}
          onPress={() => onTabChange('ingredients')}
        />
        <TabItem
          label="Theo tên món"
          icon="search-outline"
          isActive={activeTab === 'name'}
          onPress={() => onTabChange('name')}
        />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFF9F4',
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: '#FFE0C8',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    gap: 6,
  },
  tabActive: {
    backgroundColor: '#FF7A18',
    shadowColor: '#FF7A18',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  tabPressed: {
    opacity: 0.8,
  },
  tabIcon: {},
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2F4858',
  },
  tabTextActive: {
    color: '#ffffff',
  },
});


