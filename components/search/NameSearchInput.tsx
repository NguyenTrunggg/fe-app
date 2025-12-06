/**
 * NameSearchInput - Input tìm kiếm theo tên món với autocomplete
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
import { AutocompleteSuggestion } from '@/types/search.types';

interface NameSearchInputProps {
  value: string;
  onChangeText: (text: string) => void;
  onSearch: () => void;
  suggestions?: AutocompleteSuggestion[];
  showSuggestions?: boolean;
  onSelectSuggestion?: (suggestion: AutocompleteSuggestion) => void;
  onDismissSuggestions?: () => void;
  isLoading?: boolean;
  isLoadingAutocomplete?: boolean;
  placeholder?: string;
}

export const NameSearchInput = memo(
  forwardRef<TextInput, NameSearchInputProps>(
    (
      {
        value = '',
        onChangeText,
        onSearch,
        suggestions = [],
        showSuggestions = false,
        onSelectSuggestion,
        onDismissSuggestions,
        isLoading = false,
        isLoadingAutocomplete = false,
        placeholder = 'Nhập tên món ăn...',
      },
      ref
    ) => {
      // Ensure suggestions is an array
      const safeSuggestions = Array.isArray(suggestions) ? suggestions : [];
      const handleSearch = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onSearch();
      };

      const handleSelectSuggestion = (suggestion: AutocompleteSuggestion) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onSelectSuggestion?.(suggestion);
      };

      const handleClear = () => {
        onChangeText('');
        onDismissSuggestions?.();
      };

      const getSuggestionIcon = (type: AutocompleteSuggestion['type']) => {
        switch (type) {
          case 'recipe':
            return 'restaurant-outline';
          case 'ingredient':
            return 'leaf-outline';
          case 'category':
            return 'folder-outline';
          default:
            return 'search-outline';
        }
      };

      return (
        <View style={styles.container}>
          <View style={styles.inputContainer}>
            <Ionicons name="search-outline" size={20} color="#B8C1CC" style={styles.icon} />
            <TextInput
              ref={ref}
              value={value}
              onChangeText={onChangeText}
              placeholder={placeholder}
              placeholderTextColor="#B8C1CC"
              style={styles.input}
              returnKeyType="search"
              onSubmitEditing={handleSearch}
              autoCorrect={false}
              autoCapitalize="none"
            />
            {isLoadingAutocomplete && (
              <ActivityIndicator size="small" color="#FF7A18" style={styles.autocompleteLoader} />
            )}
            {value && value.length > 0 && !isLoadingAutocomplete && (
              <Pressable onPress={handleClear} style={styles.clearButton}>
                <Ionicons name="close-circle" size={20} color="#B8C1CC" />
              </Pressable>
            )}
            <Pressable
              onPress={handleSearch}
              disabled={isLoading}
              style={({ pressed }) => [
                styles.searchButton,
                pressed && styles.searchButtonPressed,
                isLoading && styles.searchButtonDisabled,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Tìm kiếm"
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Ionicons name="arrow-forward" size={18} color="#ffffff" />
              )}
            </Pressable>
          </View>

          {/* Autocomplete Dropdown */}
          {showSuggestions && safeSuggestions.length > 0 && (
            <View style={styles.suggestionsContainer}>
              {safeSuggestions.map((suggestion, index) => (
                <Pressable
                  key={`suggestion-${index}-${suggestion.type || 'unknown'}-${suggestion.id || suggestion.text}`}
                  onPress={() => handleSelectSuggestion(suggestion)}
                  style={({ pressed }) => [
                    styles.suggestionItem,
                    pressed && styles.suggestionItemPressed,
                    index === safeSuggestions.length - 1 && styles.suggestionItemLast,
                  ]}
                >
                  <Ionicons
                    name={getSuggestionIcon(suggestion.type)}
                    size={16}
                    color="#6C7483"
                    style={styles.suggestionIcon}
                  />
                  <View style={styles.suggestionContent}>
                    <Text style={styles.suggestionText} numberOfLines={1}>
                      {suggestion.text}
                    </Text>
                    {suggestion.metadata?.category && (
                      <Text style={styles.suggestionMeta}>{suggestion.metadata.category}</Text>
                    )}
                  </View>
                  <Ionicons name="arrow-forward" size={14} color="#B8C1CC" />
                </Pressable>
              ))}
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
    zIndex: 100,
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
  autocompleteLoader: {
    marginRight: 8,
  },
  clearButton: {
    padding: 4,
    marginRight: 4,
  },
  searchButton: {
    backgroundColor: '#FF7A18',
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  searchButtonDisabled: {
    opacity: 0.6,
  },
  suggestionsContainer: {
    position: 'absolute',
    top: '100%',
    left: 16,
    right: 16,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    marginTop: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    maxHeight: 280,
    overflow: 'hidden',
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F0F0F0',
  },
  suggestionItemPressed: {
    backgroundColor: '#FFF9F4',
  },
  suggestionItemLast: {
    borderBottomWidth: 0,
  },
  suggestionIcon: {
    marginRight: 10,
  },
  suggestionContent: {
    flex: 1,
  },
  suggestionText: {
    fontSize: 14,
    color: '#2F2D2F',
    fontWeight: '500',
  },
  suggestionMeta: {
    fontSize: 12,
    color: '#6C7483',
    marginTop: 2,
  },
});

