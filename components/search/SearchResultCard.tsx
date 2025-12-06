import { memo } from 'react';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

interface SearchResultCardProps {
  title: string;
  description: string;
  timeLabel: string;
  difficultyLabel: string;
  ratingLabel: string;
  imageSource: number;
}

export const SearchResultCard = memo(
  ({ title, description, timeLabel, difficultyLabel, ratingLabel, imageSource }: SearchResultCardProps) => {
    return (
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <View style={styles.avatar} />
          <View style={styles.headerText}>
            <Text style={styles.authorName}>TasteCraft Chef</Text>
            <Text style={styles.metaText}>{timeLabel}</Text>
          </View>
        </View>

        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description} numberOfLines={3}>
          {description}
        </Text>

        <View style={styles.contentRow}>
          <View style={styles.metaPills}>
            <View style={styles.pill}>
              <Text style={styles.pillText}>{timeLabel}</Text>
            </View>
            <View style={styles.pill}>
              <Text style={styles.pillText}>{difficultyLabel}</Text>
            </View>
            <View style={styles.pill}>
              <Text style={styles.pillText}>{ratingLabel}</Text>
            </View>
          </View>
          <Image source={imageSource} style={styles.image} contentFit="cover" />
        </View>

        <View style={styles.actionsRow}>
          <Text style={styles.actionText}>♡ 124</Text>
          <Text style={styles.actionText}>💬 32</Text>
          <Text style={styles.actionText}>⟳ 8</Text>
          <Text style={styles.actionText}>➤ 12</Text>
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#ffffff',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFE4D6',
    marginRight: 10,
  },
  headerText: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  authorName: {
    fontWeight: '700',
    color: '#2F2D2F',
  },
  metaText: {
    color: '#6C7483',
    fontSize: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2F2D2F',
    marginBottom: 4,
  },
  description: {
    color: '#5F6C7B',
    marginBottom: 10,
    lineHeight: 20,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  metaPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    flex: 1,
    marginRight: 12,
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#FFF9F4',
  },
  pillText: {
    fontSize: 12,
    color: '#2F4858',
    fontWeight: '500',
  },
  image: {
    width: 96,
    height: 96,
    borderRadius: 18,
    backgroundColor: '#E5E7EB',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  actionText: {
    fontSize: 12,
    color: '#6C7483',
  },
});



