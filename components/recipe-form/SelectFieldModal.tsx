import { Modal, Pressable, StyleSheet, Text, View, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldModalProps {
  visible: boolean;
  title: string;
  options: SelectOption[];
  selectedValue?: string;
  onSelect: (value: string) => void;
  onClose: () => void;
}

export const SelectFieldModal = ({
  visible,
  title,
  options,
  selectedValue,
  onSelect,
  onClose,
}: SelectFieldModalProps) => {
  const handleSelect = (value: string) => {
    onSelect(value);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <SafeAreaView style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#2F4858" />
            </Pressable>
          </View>
          <FlatList
            data={options}
            keyExtractor={(item) => item.value}
            renderItem={({ item }) => (
              <Pressable
                style={[styles.option, selectedValue === item.value && styles.optionSelected]}
                onPress={() => handleSelect(item.value)}>
                <Text style={[styles.optionText, selectedValue === item.value && styles.optionTextSelected]}>
                  {item.label}
                </Text>
                {selectedValue === item.value && <Ionicons name="checkmark" size={20} color="#FF7A18" />}
              </Pressable>
            )}
          />
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#FFE0C8',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2F4858',
  },
  closeButton: {
    padding: 4,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#FFF9F4',
  },
  optionSelected: {
    backgroundColor: '#FFF9F4',
  },
  optionText: {
    fontSize: 16,
    color: '#2F2D2F',
  },
  optionTextSelected: {
    color: '#FF7A18',
    fontWeight: '600',
  },
});


