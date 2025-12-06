import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import type { RecipeIngredient } from '@/types/recipe.types';

interface IngredientsListProps {
  ingredients: RecipeIngredient[];
  servings: number;
}

export const IngredientsList = ({ ingredients, servings }: IngredientsListProps) => {
  return (
    <View style={styles.container}>
      {/* Section Header */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons name="basket-outline" size={22} color="#FF6B00" />
          <Text style={styles.title}>Nguyên liệu</Text>
        </View>
        <View style={styles.servingsBadge}>
          <Ionicons name="people-outline" size={14} color="#666" />
          <Text style={styles.servingsText}>{servings} người</Text>
        </View>
      </View>

      {/* Ingredients List */}
      <View style={styles.list}>
        {ingredients.map((item, index) => (
          <View key={item.id} style={styles.ingredientItem}>
            <View style={styles.bulletPoint} />
            <View style={styles.ingredientInfo}>
              <Text style={styles.ingredientName}>{item.ingredientName}</Text>
              {item.notes && <Text style={styles.ingredientNotes}>{item.notes}</Text>}
            </View>
            <Text style={styles.ingredientQuantity}>
              {item.quantity} {item.unit}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  servingsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  servingsText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  list: {
    gap: 12,
  },
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bulletPoint: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF6B00',
    marginTop: 6,
    marginRight: 12,
  },
  ingredientInfo: {
    flex: 1,
  },
  ingredientName: {
    fontSize: 15,
    color: '#000',
    fontWeight: '500',
  },
  ingredientNotes: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
  ingredientQuantity: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
    minWidth: 80,
    textAlign: 'right',
  },
});


