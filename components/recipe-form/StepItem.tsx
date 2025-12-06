import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { forwardRef } from 'react';
import type { CreateRecipeStep } from '@/types/recipe.types';
import { ImageUploadField } from './ImageUploadField';

interface StepItemProps {
  step: CreateRecipeStep;
  onRemove?: () => void;
  onUpdate: (updates: Partial<CreateRecipeStep>) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
  error?: string | null;
  index: number;
}

export const StepItem = forwardRef<TextInput, StepItemProps>(
  ({ step, onRemove, onUpdate, onMoveUp, onMoveDown, canMoveUp, canMoveDown, error, index }, ref) => {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.numberBadge}>
            <Text style={styles.number}>{index + 1}</Text>
          </View>
          <View style={styles.headerActions}>
            {onMoveUp && (
              <TouchableOpacity
                style={[styles.actionButton, !canMoveUp && styles.actionButtonDisabled]}
                onPress={onMoveUp}
                disabled={!canMoveUp}>
                <Ionicons name="chevron-up" size={20} color={canMoveUp ? '#2F4858' : '#B8C1CC'} />
              </TouchableOpacity>
            )}
            {onMoveDown && (
              <TouchableOpacity
                style={[styles.actionButton, !canMoveDown && styles.actionButtonDisabled]}
                onPress={onMoveDown}
                disabled={!canMoveDown}>
                <Ionicons name="chevron-down" size={20} color={canMoveDown ? '#2F4858' : '#B8C1CC'} />
              </TouchableOpacity>
            )}
            {onRemove && (
              <TouchableOpacity style={styles.actionButton} onPress={onRemove}>
                <Ionicons name="close-circle" size={24} color="#B42318" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <TextInput
          ref={ref}
          style={[styles.descriptionInput, error ? styles.inputError : undefined]}
          value={step.description}
          onChangeText={(text) => onUpdate({ description: text })}
          placeholder="Mô tả bước thực hiện..."
          placeholderTextColor="#B8C1CC"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        <View style={styles.footer}>
          <View style={styles.durationContainer}>
            <Ionicons name="time-outline" size={16} color="#6C7483" />
            <TextInput
              style={[styles.durationInput, error ? styles.inputError : undefined]}
              value={step.duration ? step.duration.toString() : ''}
              onChangeText={(text) => {
                const num = parseInt(text) || undefined;
                onUpdate({ duration: num });
              }}
              placeholder="Phút"
              placeholderTextColor="#B8C1CC"
              keyboardType="number-pad"
            />
            <Text style={styles.durationLabel}>phút</Text>
          </View>
        </View>

        <ImageUploadField
          label="Ảnh minh họa (tùy chọn)"
          value={step.image}
          onChange={(uri) => onUpdate({ image: uri || undefined })}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    );
  }
);

StepItem.displayName = 'StepItem';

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
    justifyContent: 'space-between',
  },
  numberBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FF7A18',
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 4,
  },
  actionButtonDisabled: {
    opacity: 0.3,
  },
  descriptionInput: {
    borderWidth: 1,
    borderColor: '#FFE0C8',
    borderRadius: 12,
    backgroundColor: '#ffffff',
    padding: 12,
    fontSize: 15,
    color: '#2F2D2F',
    minHeight: 100,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: '#F87171',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  durationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  durationInput: {
    borderWidth: 1,
    borderColor: '#FFE0C8',
    borderRadius: 8,
    backgroundColor: '#ffffff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 14,
    color: '#2F2D2F',
    width: 60,
    textAlign: 'center',
  },
  durationLabel: {
    fontSize: 13,
    color: '#6C7483',
  },
  error: {
    color: '#B42318',
    fontSize: 13,
  },
});


