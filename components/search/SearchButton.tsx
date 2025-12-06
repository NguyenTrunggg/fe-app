/**
 * SearchButton - Nút tìm kiếm chính
 */

import { memo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface SearchButtonProps {
  onPress: () => void;
  title?: string;
  isLoading?: boolean;
  disabled?: boolean;
  ingredientCount?: number;
}

export const SearchButton = memo(
  ({
    onPress,
    title = 'Tìm công thức',
    isLoading = false,
    disabled = false,
    ingredientCount = 0,
  }: SearchButtonProps) => {
    const handlePress = () => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onPress();
    };

    const isDisabled = disabled || isLoading;

    return (
      <View style={styles.container}>
        <Pressable
          onPress={handlePress}
          disabled={isDisabled}
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
            isDisabled && styles.buttonDisabled,
          ]}
          accessibilityRole="button"
          accessibilityState={{ disabled: isDisabled }}
        >
          {isLoading ? (
            <>
              <ActivityIndicator size="small" color="#ffffff" style={styles.loader} />
              <Text style={styles.buttonText}>Đang tìm kiếm...</Text>
            </>
          ) : (
            <>
              <Ionicons name="search" size={20} color="#ffffff" style={styles.icon} />
              <Text style={styles.buttonText}>{title}</Text>
              {ingredientCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{ingredientCount}</Text>
                </View>
              )}
            </>
          )}
        </Pressable>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF7A18',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 24,
    shadowColor: '#FF7A18',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 6,
  },
  buttonPressed: {
    transform: [{ translateY: 1.5 }],
    opacity: 0.95,
  },
  buttonDisabled: {
    backgroundColor: '#B8C1CC',
    shadowOpacity: 0,
    elevation: 0,
  },
  icon: {
    marginRight: 8,
  },
  loader: {
    marginRight: 10,
  },
  buttonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  badge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginLeft: 10,
  },
  badgeText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
});


