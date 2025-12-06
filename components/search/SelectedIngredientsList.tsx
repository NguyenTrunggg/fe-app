/**
 * SelectedIngredientsList - Hiển thị danh sách nguyên liệu đã chọn
 */

import { memo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface SelectedIngredientsListProps {
  ingredients: string[];
  onRemove: (ingredient: string) => void;
  onClear: () => void;
}

interface IngredientTagProps {
  label: string;
  onRemove: () => void;
}

const IngredientTag = memo(({ label, onRemove }: IngredientTagProps) => {
  const handleRemove = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onRemove();
  };

  return (
    <View style={styles.tag}>
      <Text style={styles.tagText}>{label}</Text>
      <Pressable
        onPress={handleRemove}
        style={styles.removeButton}
        accessibilityRole="button"
        accessibilityLabel={`Xóa ${label}`}
        hitSlop={8}
      >
        <Ionicons name="close" size={14} color="#ffffff" />
      </Pressable>
    </View>
  );
});

export const SelectedIngredientsList = memo(
  ({ ingredients = [], onRemove, onClear }: SelectedIngredientsListProps) => {
    if (!Array.isArray(ingredients) || ingredients.length === 0) return null;

    const handleClear = () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      onClear();
    };

    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Ionicons name="checkmark-circle" size={16} color="#FF7A18" />
            <Text style={styles.headerText}>
              Nguyên liệu đã chọn ({ingredients.length})
            </Text>
          </View>
          <Pressable
            onPress={handleClear}
            style={({ pressed }) => [styles.clearButton, pressed && styles.clearButtonPressed]}
            accessibilityRole="button"
            accessibilityLabel="Xóa tất cả"
          >
            <Text style={styles.clearText}>Xóa hết</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tagsContainer}
        >
          {ingredients.map((ingredient, index) => (
            <IngredientTag
              key={`${ingredient}-${index}`}
              label={ingredient}
              onRemove={() => onRemove(ingredient)}
            />
          ))}
        </ScrollView>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2F4858',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  clearButton: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  clearButtonPressed: {
    opacity: 0.7,
  },
  clearText: {
    fontSize: 13,
    color: '#FF7A18',
    fontWeight: '600',
  },
  tagsContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingRight: 16,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2F4858',
    borderRadius: 999,
    paddingLeft: 14,
    paddingRight: 8,
    paddingVertical: 8,
    gap: 8,
  },
  tagText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
  removeButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

