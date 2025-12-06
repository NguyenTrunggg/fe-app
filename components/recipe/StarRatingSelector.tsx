import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface StarRatingSelectorProps {
  rating: number;
  onRatingChange: (rating: number) => void;
  errorMessage?: string | null;
}

export const StarRatingSelector = ({ rating, onRatingChange, errorMessage }: StarRatingSelectorProps) => {
  const handleStarPress = (selectedRating: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onRatingChange(selectedRating);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Đánh giá</Text>
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            onPress={() => handleStarPress(star)}
            style={styles.starButton}
            accessibilityRole="button"
            accessibilityLabel={`Đánh giá ${star} sao`}
            accessibilityState={{ selected: star <= rating }}>
            <Ionicons
              name={star <= rating ? 'star' : 'star-outline'}
              size={40}
              color={star <= rating ? '#FFB800' : '#E0E0E0'}
            />
          </TouchableOpacity>
        ))}
      </View>
      {rating > 0 && (
        <Text style={styles.ratingText}>
          {rating === 1 && 'Rất tệ'}
          {rating === 2 && 'Tệ'}
          {rating === 3 && 'Bình thường'}
          {rating === 4 && 'Tốt'}
          {rating === 5 && 'Rất tốt'}
        </Text>
      )}
      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2F4858',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  starButton: {
    padding: 4,
  },
  ratingText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2F4858',
    textAlign: 'center',
  },
  error: {
    color: '#B42318',
    fontSize: 13,
    textAlign: 'center',
  },
});

