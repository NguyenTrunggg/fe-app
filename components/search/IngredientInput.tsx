/**
 * IngredientInput - Input để nhập nguyên liệu với nút thêm
 */

import { forwardRef, memo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface IngredientInputProps {
  value: string;
  onChangeText: (text: string) => void;
  onAdd: () => void;
  onSubmit?: () => void;
  placeholder?: string;
  isLoading?: boolean;
}

export const IngredientInput = memo(
  forwardRef<TextInput, IngredientInputProps>(
    (
      {
        value,
        onChangeText,
        onAdd,
        onSubmit,
        placeholder = 'Nhập nguyên liệu...',
        isLoading = false,
      },
      ref
    ) => {
      const handleAdd = () => {
        if (value && value.trim()) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onAdd();
        }
      };

      const handleSubmit = () => {
        if (value && value.trim()) {
          onAdd();
        } else if (onSubmit) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          onSubmit();
        }
      };

      return (
        <View style={styles.container}>
          <View style={styles.inputContainer}>
            <Ionicons name="add-circle-outline" size={20} color="#B8C1CC" style={styles.icon} />
            <TextInput
              ref={ref}
              value={value}
              onChangeText={onChangeText}
              placeholder={placeholder}
              placeholderTextColor="#B8C1CC"
              style={styles.input}
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
              autoCorrect={false}
              autoCapitalize="none"
            />
            {value && value.trim() ? (
              <Pressable
                onPress={handleAdd}
                style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}
                accessibilityRole="button"
                accessibilityLabel="Thêm nguyên liệu"
              >
                <Text style={styles.addButtonText}>Thêm</Text>
              </Pressable>
            ) : null}
          </View>

          {isLoading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#FF7A18" />
              <Text style={styles.loadingText}>Đang tải gợi ý...</Text>
            </View>
          )}
        </View>
      );
    }
  )
);

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9F4',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FFE0C8',
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#2F2D2F',
    paddingVertical: 10,
  },
  addButton: {
    backgroundColor: '#FF7A18',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  loadingText: {
    fontSize: 13,
    color: '#6C7483',
  },
});

