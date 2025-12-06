import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface FormSectionProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export const FormSection = ({ title, subtitle, children }: FormSectionProps) => (
  <View style={styles.container}>
    <View style={styles.header}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
    <View style={styles.content}>{children}</View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  header: {
    gap: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2F4858',
  },
  subtitle: {
    fontSize: 13,
    color: '#6C7483',
    lineHeight: 18,
  },
  content: {
    gap: 16,
  },
});


