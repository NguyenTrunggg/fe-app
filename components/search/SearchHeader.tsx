import { StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';

const logoSource = require('@/assets/images/icon.png');

interface SearchHeaderProps {
  value: string;
  onChangeText: (text: string) => void;
}

export const SearchHeader = ({ value, onChangeText }: SearchHeaderProps) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <View style={styles.iconStub} />
        <Image source={logoSource} style={styles.logo} />
        <View style={styles.iconStub} />
      </View>
      <View style={styles.searchContainer}>
        <TextInput
          placeholder="Nhập nguyên liệu bạn đang có..."
          placeholderTextColor="#B8C1CC"
          value={value}
          onChangeText={onChangeText}
          style={styles.input}
          returnKeyType="search"
        />
      </View>
      <View style={styles.helperRow}>
        <Text style={styles.helperText}>Gợi ý:</Text>
        <Text style={styles.helperHighlight}> Ức gà, trứng, cà chua...</Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#FFF6EF',
  },
  topBar: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  iconStub: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'transparent',
  },
  logo: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  input: {
    backgroundColor: '#FFF9F4',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#FFE0C8',
    fontSize: 15,
    color: '#2F2D2F',
  },
  helperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  helperText: {
    fontSize: 13,
    color: '#6C7483',
  },
  helperHighlight: {
    fontSize: 13,
    color: '#2F4858',
    fontWeight: '600',
  },
});



