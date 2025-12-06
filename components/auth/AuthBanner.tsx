import { StyleSheet, Text, View } from 'react-native';

type BannerVariant = 'success' | 'error' | 'info';

interface AuthBannerProps {
  message: string;
  variant?: BannerVariant;
}

const variantStyles: Record<BannerVariant, { backgroundColor: string; color: string }> = {
  success: { backgroundColor: '#E6F7E9', color: '#1F6C3B' },
  error: { backgroundColor: '#FFE4E4', color: '#B42318' },
  info: { backgroundColor: '#FFF4DB', color: '#8B5A0A' },
};

export const AuthBanner = ({ message, variant = 'info' }: AuthBannerProps) => {
  const colors = variantStyles[variant];

  return (
    <View style={[styles.container, { backgroundColor: colors.backgroundColor }]}>
      <View style={styles.icon} />
      <Text style={[styles.text, { color: colors.color }]}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#FFE3BF',
  },
  icon: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: '#FF7A18',
  },
  text: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
    lineHeight: 20,
  },
});


