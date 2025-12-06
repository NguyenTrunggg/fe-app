import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface HomeQuickActionProps {
  label: string;
  description: string;
  icon?: ReactNode;
  onPress?: () => void;
}

export const HomeQuickAction = ({ label, description, icon, onPress }: HomeQuickActionProps) => {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}>
      <View style={styles.iconContainer}>{icon}</View>
      <View style={styles.textContainer}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    marginBottom: 12,
    shadowColor: '#FF7A18',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    gap: 12,
  },
  pressed: {
    transform: [{ translateY: 1.5 }],
    opacity: 0.96,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: '#FFF6EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 1,
    gap: 4,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2F4858',
  },
  description: {
    fontSize: 13,
    color: '#6C7483',
  },
});



