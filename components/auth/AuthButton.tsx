import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

interface AuthButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary';
}

export const AuthButton = ({ title, onPress, disabled, loading, variant = 'primary' }: AuthButtonProps) => (
  <Pressable
    accessibilityRole="button"
    onPress={onPress}
    disabled={disabled || loading}
    style={({ pressed }) => [
      styles.base,
      variant === 'secondary' ? styles.secondary : styles.primary,
      (disabled || loading) && styles.disabled,
      pressed && !disabled ? styles.pressed : undefined,
    ]}>
    <View style={styles.inner}>
      {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.label}>{title}</Text>}
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  base: {
    borderRadius: 18,
    shadowColor: '#FF7A18',
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20,
    elevation: 6,
  },
  inner: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  primary: {
    backgroundColor: '#FF7A18',
  },
  secondary: {
    backgroundColor: '#2F4858',
    shadowColor: '#2F4858',
  },
  disabled: {
    opacity: 0.4,
  },
  pressed: {
    transform: [{ translateY: 1.5 }],
  },
  label: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});


