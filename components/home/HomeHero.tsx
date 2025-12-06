import { ReactNode } from 'react';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

const heroImage = require('@/assets/images/icon.png');

interface HomeHeroProps {
  title: string;
  subtitle: string;
  actions?: ReactNode;
}

export const HomeHero = ({ title, subtitle, actions }: HomeHeroProps) => {
  return (
    <View style={styles.hero}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>TasteCraft</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      {actions && <View style={styles.actions}>{actions}</View>}
      <Image source={heroImage} style={styles.heroImage} contentFit="contain" />
    </View>
  );
};

const styles = StyleSheet.create({
  hero: {
    backgroundColor: '#FFE4D6',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    overflow: 'hidden',
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#2F4858',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  badgeText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2F4858',
    marginTop: 12,
  },
  subtitle: {
    fontSize: 15,
    color: '#6C7483',
    lineHeight: 22,
    marginTop: 4,
    maxWidth: 260,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  heroImage: {
    position: 'absolute',
    right: 10,
    bottom: 2,
    width: 120,
    height: 120,
    opacity: 0.18,
  },
});



