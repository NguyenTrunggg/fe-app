import { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';

const cookingIcon = require('@/assets/images/icon.png');

interface AuthScreenProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export const AuthScreen = ({ title, subtitle, children, footer }: AuthScreenProps) => (
  <SafeAreaView style={styles.safeArea}>
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>TasteCraft</Text>
          </View>
          <Text style={styles.heroTitle}>Nuôi dưỡng cảm hứng vào bữa ăn</Text>
          <Text style={styles.heroSubtitle}>Khám phá + chia sẻ + quản lý công thức nấu ăn mỗi ngày</Text>
          <Image source={cookingIcon} style={styles.heroImage} contentFit="contain" />
        </View>

        <View style={styles.card}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{title}</Text>
            <View style={styles.titleAccent} />
          </View>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          <View style={styles.content}>{children}</View>
          {footer}
        </View>
      </ScrollView>
      <View style={styles.decorTop} />
      <View style={styles.decorBottom} />
    </KeyboardAvoidingView>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFF6EF',
  },
  flex: {
    flex: 1,
    paddingHorizontal: 16,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  hero: {
    backgroundColor: '#FFE4D6',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    overflow: 'hidden',
  },
  heroBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#2F4858',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  heroBadgeText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2F4858',
    marginTop: 12,
  },
  heroSubtitle: {
    color: '#5F6C7B',
    marginTop: 4,
    maxWidth: 260,
    lineHeight: 20,
  },
  heroImage: {
    position: 'absolute',
    width: 120,
    height: 120,
    right: 16,
    bottom: 6,
    opacity: 0.2,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#FF7A18',
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.1,
    shadowRadius: 30,
    elevation: 8,
    gap: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  titleAccent: {
    flex: 1,
    height: 2,
    backgroundColor: '#FFD89C',
    borderRadius: 999,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#2F4858',
  },
  subtitle: {
    fontSize: 15,
    color: '#6C7483',
    lineHeight: 22,
  },
  content: {
    gap: 16,
  },
  decorTop: {
    position: 'absolute',
    top: -60,
    right: -40,
    width: 160,
    height: 160,
    backgroundColor: '#FFD8C2',
    borderRadius: 999,
    opacity: 0.4,
  },
  decorBottom: {
    position: 'absolute',
    bottom: -40,
    left: -40,
    width: 140,
    height: 140,
    backgroundColor: '#FFEDD5',
    borderRadius: 999,
    opacity: 0.4,
  },
});


