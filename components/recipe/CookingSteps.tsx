import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';

import type { RecipeStep } from '@/types/recipe.types';
import { getImageUrl } from '@/services/api';

interface CookingStepsProps {
  steps: RecipeStep[];
}

const formatDuration = (minutes: number | null | undefined): string | null => {
  if (!minutes) return null;
  if (minutes < 60) return `${minutes} phút`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours} giờ`;
};

export const CookingSteps = ({ steps }: CookingStepsProps) => {
  const sortedSteps = [...steps].sort((a, b) => a.stepNumber - b.stepNumber);

  return (
    <View style={styles.container}>
      {/* Section Header */}
      <View style={styles.header}>
        <Ionicons name="restaurant-outline" size={22} color="#FF6B00" />
        <Text style={styles.title}>Cách làm</Text>
        <Text style={styles.stepCount}>{steps.length} bước</Text>
      </View>

      {/* Steps List */}
      <View style={styles.stepsContainer}>
        {sortedSteps.map((step, index) => (
          <View key={step.id} style={styles.stepItem}>
            {/* Step Number */}
            <View style={styles.stepNumberContainer}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{step.stepNumber}</Text>
              </View>
              {index < sortedSteps.length - 1 && <View style={styles.stepLine} />}
            </View>

            {/* Step Content */}
            <View style={styles.stepContent}>
              {/* Duration Badge */}
              {step.duration && (
                <View style={styles.durationBadge}>
                  <Ionicons name="time-outline" size={12} color="#666" />
                  <Text style={styles.durationText}>{formatDuration(step.duration)}</Text>
                </View>
              )}

              {/* Description */}
              <Text style={styles.stepDescription}>{step.description}</Text>

              {/* Step Image */}
              {step.image && (
                <Image source={{ uri: getImageUrl(step.image) || '' }} style={styles.stepImage} contentFit="cover" />
              )}
            </View>
          </View>
        ))}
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
  stepCount: {
    fontSize: 13,
    color: '#999',
  },
  stepsContainer: {
    gap: 0,
  },
  stepItem: {
    flexDirection: 'row',
  },
  stepNumberContainer: {
    alignItems: 'center',
    marginRight: 16,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FF6B00',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  stepLine: {
    flex: 1,
    width: 2,
    backgroundColor: '#E5E5E5',
    marginVertical: 8,
    minHeight: 20,
  },
  stepContent: {
    flex: 1,
    paddingBottom: 20,
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginBottom: 8,
  },
  durationText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  stepDescription: {
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
  },
  stepImage: {
    width: '100%',
    height: 160,
    borderRadius: 12,
    marginTop: 12,
    backgroundColor: '#f0f0f0',
  },
});

