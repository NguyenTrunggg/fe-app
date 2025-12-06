import { memo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

interface IngredientChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
}

export const IngredientChip = memo(({ label, selected = true, onPress }: IngredientChipProps) => {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected ? styles.chipSelected : styles.chipUnselected,
        pressed && styles.chipPressed,
      ]}>
      <Text style={[styles.chipText, selected ? styles.chipTextSelected : styles.chipTextUnselected]}>
        {label}
      </Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  chip: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  chipSelected: {
    backgroundColor: '#2F4858',
  },
  chipUnselected: {
    backgroundColor: '#FFF9F4',
    borderWidth: 1,
    borderColor: '#FFE0C8',
  },
  chipPressed: {
    transform: [{ translateY: 1.5 }],
    opacity: 0.9,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
  },
  chipTextSelected: {
    color: '#ffffff',
  },
  chipTextUnselected: {
    color: '#2F4858',
  },
});



