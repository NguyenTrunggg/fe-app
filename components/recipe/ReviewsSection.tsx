import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';

import type { RecipeReview, RecipeRatingsSummary } from '@/types/recipe.types';
import { getImageUrl } from '@/services/api';

interface ReviewsSectionProps {
  ratingsSummary?: RecipeRatingsSummary;
  reviews?: RecipeReview[];
  onSeeAllPress?: () => void;
  onWriteReviewPress?: () => void;
}

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('vi-VN', { day: 'numeric', month: 'short', year: 'numeric' });
};

const RatingStars = ({ rating, size = 14 }: { rating: number; size?: number }) => {
  return (
    <View style={styles.starsRow}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Ionicons
          key={star}
          name={star <= rating ? 'star' : star - 0.5 <= rating ? 'star-half' : 'star-outline'}
          size={size}
          color="#FFB800"
        />
      ))}
    </View>
  );
};

const RatingBar = ({ rating, count, total }: { rating: number; count: number; total: number }) => {
  const percentage = total > 0 ? (count / total) * 100 : 0;

  return (
    <View style={styles.ratingBarRow}>
      <Text style={styles.ratingBarLabel}>{rating}</Text>
      <View style={styles.ratingBarTrack}>
        <View style={[styles.ratingBarFill, { width: `${percentage}%` }]} />
      </View>
      <Text style={styles.ratingBarCount}>{count}</Text>
    </View>
  );
};

export const ReviewsSection = ({
  ratingsSummary,
  reviews = [],
  onSeeAllPress,
  onWriteReviewPress,
}: ReviewsSectionProps) => {
  if (!ratingsSummary && reviews.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Ionicons name="chatbubbles-outline" size={22} color="#FF6B00" />
          <Text style={styles.title}>Đánh giá</Text>
        </View>

        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Chưa có đánh giá nào</Text>
          <TouchableOpacity style={styles.writeReviewButton} onPress={onWriteReviewPress}>
            <Text style={styles.writeReviewText}>Viết đánh giá đầu tiên</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Section Header */}
      <View style={styles.header}>
        <Ionicons name="chatbubbles-outline" size={22} color="#FF6B00" />
        <Text style={styles.title}>Đánh giá</Text>
        {ratingsSummary && <Text style={styles.totalCount}>({ratingsSummary.totalRatings})</Text>}
      </View>

      {/* Rating Summary */}
      {ratingsSummary && (
        <View style={styles.summaryContainer}>
          <View style={styles.summaryLeft}>
            <Text style={styles.averageRating}>{ratingsSummary.averageRating.toFixed(1)}</Text>
            <RatingStars rating={ratingsSummary.averageRating} size={18} />
            <Text style={styles.totalRatings}>{ratingsSummary.totalRatings} đánh giá</Text>
          </View>

          {ratingsSummary.breakdown && (
            <View style={styles.summaryRight}>
              {[5, 4, 3, 2, 1].map((star) => {
                const item = ratingsSummary.breakdown?.find((b) => b.rating === star);
                return (
                  <RatingBar
                    key={star}
                    rating={star}
                    count={item?.count || 0}
                    total={ratingsSummary.totalRatings}
                  />
                );
              })}
            </View>
          )}
        </View>
      )}

      {/* Reviews List */}
      {reviews.length > 0 && (
        <View style={styles.reviewsList}>
          {reviews.slice(0, 3).map((review) => (
            <View key={review.id} style={styles.reviewItem}>
              <View style={styles.reviewHeader}>
                <Image source={{ uri: getImageUrl(review.user.avatar) || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100' }} style={styles.reviewAvatar} />
                <View style={styles.reviewHeaderInfo}>
                  <Text style={styles.reviewAuthor}>{review.user.fullName}</Text>
                  <View style={styles.reviewMeta}>
                    <RatingStars rating={review.rating} size={12} />
                    <Text style={styles.reviewDate}>{formatDate(review.createdAt)}</Text>
                  </View>
                </View>
              </View>
              {review.comment && <Text style={styles.reviewComment}>{review.comment}</Text>}
              {review.imageUrl && (
                <Image source={{ uri: getImageUrl(review.imageUrl) || '' }} style={styles.reviewImage} />
              )}
            </View>
          ))}
        </View>
      )}

      {/* Actions */}
      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.writeReviewButton} onPress={onWriteReviewPress}>
          <Ionicons name="create-outline" size={18} color="#FF6B00" />
          <Text style={styles.writeReviewText}>Viết đánh giá</Text>
        </TouchableOpacity>

        {reviews.length > 3 && (
          <TouchableOpacity onPress={onSeeAllPress}>
            <Text style={styles.seeAllText}>Xem tất cả →</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    flex: 1,
  },
  totalCount: {
    fontSize: 14,
    color: '#999',
  },
  summaryContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  summaryLeft: {
    alignItems: 'center',
    paddingRight: 20,
    borderRightWidth: 1,
    borderRightColor: '#F0F0F0',
  },
  averageRating: {
    fontSize: 40,
    fontWeight: '700',
    color: '#000',
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
    marginVertical: 4,
  },
  totalRatings: {
    fontSize: 12,
    color: '#999',
  },
  summaryRight: {
    flex: 1,
    paddingLeft: 20,
    justifyContent: 'center',
    gap: 4,
  },
  ratingBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ratingBarLabel: {
    fontSize: 12,
    color: '#666',
    width: 12,
  },
  ratingBarTrack: {
    flex: 1,
    height: 6,
    backgroundColor: '#F0F0F0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  ratingBarFill: {
    height: '100%',
    backgroundColor: '#FFB800',
    borderRadius: 3,
  },
  ratingBarCount: {
    fontSize: 12,
    color: '#999',
    width: 24,
    textAlign: 'right',
  },
  reviewsList: {
    gap: 16,
  },
  reviewItem: {
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  reviewAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f0f0f0',
    marginRight: 10,
  },
  reviewHeaderInfo: {
    flex: 1,
  },
  reviewAuthor: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  reviewMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  reviewDate: {
    fontSize: 12,
    color: '#999',
  },
  reviewComment: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  reviewImage: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    marginTop: 8,
    backgroundColor: '#f0f0f0',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
  },
  writeReviewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF3E6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  writeReviewText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF6B00',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF6B00',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    marginBottom: 12,
  },
});

