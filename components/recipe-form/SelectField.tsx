import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SelectFieldModal } from './SelectFieldModal';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps {
  label: string;
  value?: string;
  options: SelectOption[];
  onSelect: (value: string) => void;
  placeholder?: string;
  errorMessage?: string | null;
  icon?: keyof typeof Ionicons.glyphMap;
}

export const SelectField = ({
  label,
  value,
  options,
  onSelect,
  placeholder = 'Chọn...',
  errorMessage,
  icon,
}: SelectFieldProps) => {
  const [modalVisible, setModalVisible] = useState(false);
  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <>
      <View style={styles.container}>
        <Text style={styles.label}>{label}</Text>
        <TouchableOpacity
          style={[styles.selectButton, errorMessage ? styles.selectButtonError : undefined]}
          onPress={() => setModalVisible(true)}>
          <View style={styles.selectContent}>
            {icon && <Ionicons name={icon} size={20} color="#6C7483" style={styles.icon} />}
            <Text style={[styles.selectText, !selectedOption && styles.placeholder]}>
              {selectedOption ? selectedOption.label : placeholder}
            </Text>
          </View>
          <Ionicons name="chevron-down" size={20} color="#6C7483" />
        </TouchableOpacity>
        {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
      </View>

      <SelectFieldModal
        visible={modalVisible}
        title={label}
        options={options}
        selectedValue={value}
        onSelect={onSelect}
        onClose={() => setModalVisible(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2F4858',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#FFE0C8',
    borderRadius: 16,
    backgroundColor: '#FFF9F4',
    paddingHorizontal: 16,
    paddingVertical: 14,
    shadowColor: '#FF9F68',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 2,
  },
  selectButtonError: {
    borderColor: '#F87171',
    shadowColor: '#F87171',
  },
  selectContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    marginRight: 8,
  },
  selectText: {
    fontSize: 16,
    color: '#2F2D2F',
    flex: 1,
  },
  placeholder: {
    color: '#B8C1CC',
  },
  error: {
    color: '#B42318',
    fontSize: 13,
  },
});

