import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { forwardRef } from 'react';
import type { Ingredient } from '@/types/catalog.types';
import type { CreateRecipeIngredient } from '@/types/recipe.types';

interface IngredientItemProps {
  ingredient: CreateRecipeIngredient & { ingredientName?: string };
  availableIngredients?: Ingredient[];
  onRemove: () => void;
  onUpdate: (updates: Partial<CreateRecipeIngredient>) => void;
  onSelectIngredient?: () => void;
  error?: string | null;
  index: number;
}

export const IngredientItem = forwardRef<TextInput, IngredientItemProps>(
  ({ ingredient, onRemove, onUpdate, onSelectIngredient, error, index }, ref) => {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.number}>{index + 1}</Text>
          <Text style={styles.name}>{ingredient.ingredientName || 'Chọn nguyên liệu'}</Text>
          {onRemove && (
            <TouchableOpacity style={styles.removeButton} onPress={onRemove}>
              <Ionicons name="close-circle" size={24} color="#B42318" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.inputRow}>
          <View style={styles.quantityContainer}>
            <TextInput
              ref={ref}
              style={[styles.input, styles.quantityInput, error ? styles.inputError : undefined]}
              value={ingredient.quantity.toString()}
              onChangeText={(text) => {
                const num = parseFloat(text) || 0;
                onUpdate({ quantity: num });
              }}
              placeholder="0"
              keyboardType="decimal-pad"
              placeholderTextColor="#B8C1CC"
            />
          </View>

          <View style={styles.unitContainer}>
            <TextInput
              style={[styles.input, styles.unitInput, error ? styles.inputError : undefined]}
              value={ingredient.unit}
              onChangeText={(text) => onUpdate({ unit: text })}
              placeholder="Đơn vị"
              placeholderTextColor="#B8C1CC"
            />
          </View>
        </View>

        {onSelectIngredient && (
          <TouchableOpacity style={styles.selectButton} onPress={onSelectIngredient}>
            <Ionicons name="search-outline" size={18} color="#FF7A18" />
            <Text style={styles.selectText}>
              {ingredient.ingredientName ? 'Đổi nguyên liệu' : 'Chọn nguyên liệu'}
            </Text>
          </TouchableOpacity>
        )}

        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    );
  }
);

IngredientItem.displayName = 'IngredientItem';

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: '#FFE0C8',
    borderRadius: 16,
    backgroundColor: '#FFF9F4',
    padding: 16,
    gap: 12,
    shadowColor: '#FF9F68',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  number: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FF7A18',
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 24,
  },
  name: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#2F4858',
  },
  removeButton: {
    backgroundColor: '#ffffff',
    borderRadius: 999,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  quantityContainer: {
    flex: 1,
  },
  unitContainer: {
    flex: 1.5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#FFE0C8',
    borderRadius: 12,
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#2F2D2F',
  },
  inputError: {
    borderColor: '#F87171',
  },
  quantityInput: {
    textAlign: 'center',
  },
  unitInput: {},
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
  },
  selectText: {
    fontSize: 14,
    color: '#FF7A18',
    fontWeight: '600',
  },
  error: {
    color: '#B42318',
    fontSize: 13,
  },
});


