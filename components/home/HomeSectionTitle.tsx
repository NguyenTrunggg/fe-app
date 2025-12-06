import { StyleSheet, Text, View } from 'react-native';

interface HomeSectionTitleProps {
  title: string;
  subtitle?: string;
}

export const HomeSectionTitle = ({ title, subtitle }: HomeSectionTitleProps) => {
  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.accent} />
      </View>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2F4858',
  },
  accent: {
    flex: 1,
    height: 2,
    borderRadius: 999,
    backgroundColor: '#FFD89C',
  },
  subtitle: {
    fontSize: 13,
    color: '#6C7483',
  },
});



