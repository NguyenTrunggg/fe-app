/**
 * PopularIngredients - Hiển thị nguyên liệu phổ biến để chọn nhanh
 */

import { memo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { PopularIngredient } from '@/types/search.types';

interface PopularIngredientsProps {
  ingredients: PopularIngredient[];
  selectedIngredients: string[];
  onSelect: (ingredient: string) => void;
  isLoading?: boolean;
}

interface IngredientButtonProps {
  name: string;
  isSelected: boolean;
  onPress: () => void;
}

const IngredientButton = memo(({ name, isSelected, onPress }: IngredientButtonProps) => {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.ingredientButton,
        isSelected && styles.ingredientButtonSelected,
        pressed && styles.ingredientButtonPressed,
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
    >
      <Text
        style={[
          styles.ingredientButtonText,
          isSelected && styles.ingredientButtonTextSelected,
        ]}
      >
        {name}
      </Text>
      {isSelected && (
        <Ionicons name="checkmark" size={14} color="#ffffff" style={styles.checkIcon} />
      )}
    </Pressable>
  );
});

export const PopularIngredients = memo(
  ({ ingredients = [], selectedIngredients = [], onSelect, isLoading = false }: PopularIngredientsProps) => {
    if (isLoading) {
      return (
        <View style={styles.container}>
          <View style={styles.header}>
            <Ionicons name="flame" size={16} color="#FF7A18" />
            <Text style={styles.headerText}>Nguyên liệu phổ biến</Text>
          </View>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#FF7A18" />
          </View>
        </View>
      );
    }

    if (!Array.isArray(ingredients) || ingredients.length === 0) return null;

    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Ionicons name="flame" size={16} color="#FF7A18" />
          <Text style={styles.headerText}>Nguyên liệu phổ biến</Text>
        </View>
        <View style={styles.ingredientsGrid}>
          {ingredients.map((ingredient, index) => (
            <IngredientButton
              key={ingredient.id || `ingredient-${index}-${ingredient.name}`}
              name={ingredient.name}
              isSelected={selectedIngredients.includes(ingredient.name)}
              onPress={() => onSelect(ingredient.name)}
            />
          ))}
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  headerText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2F4858',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  loadingContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  ingredientsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  ingredientButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9F4',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#FFE0C8',
  },
  ingredientButtonSelected: {
    backgroundColor: '#FF7A18',
    borderColor: '#FF7A18',
  },
  ingredientButtonPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  ingredientButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2F4858',
  },
  ingredientButtonTextSelected: {
    color: '#ffffff',
  },
  checkIcon: {
    marginLeft: 6,
  },
});

