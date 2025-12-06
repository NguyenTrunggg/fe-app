/**
 * CookingModeScreen - Fullscreen cooking mode với timer và step-by-step guide
 */

import { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Dimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useCookingMode } from '@/hooks/use-cooking-mode';
import { RecipeStep } from '@/types/recipe.types';
import { getImageUrl } from '@/services/api';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface CookingModeScreenProps {
  steps: RecipeStep[];
  recipeTitle: string;
  onClose: () => void;
}

export const CookingModeScreen = ({
  steps,
  recipeTitle,
  onClose,
}: CookingModeScreenProps) => {
  const cooking = useCookingMode(steps);

  // Auto-start when screen opens
  useEffect(() => {
    cooking.start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onClose();
  };

  const handleCompleteStep = () => {
    cooking.completeStep();
  };

  const handleNextStep = () => {
    cooking.nextStep();
  };

  const handlePreviousStep = () => {
    cooking.previousStep();
  };

  const handlePauseResume = () => {
    if (cooking.isPaused) {
      cooking.resume();
    } else {
      cooking.pause();
    }
  };

  // Completion Screen
  if (cooking.allStepsCompleted) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        <LinearGradient
          colors={['#FF6B00', '#FF8C42', '#FFA366']}
          style={StyleSheet.absoluteFill}
        />
        <SafeAreaView style={styles.completionContainer}>
          <View style={styles.completionContent}>
            <View style={styles.completionIcon}>
              <Ionicons name="checkmark-circle" size={120} color="#ffffff" />
            </View>
            <Text style={styles.completionTitle}>Hoàn thành!</Text>
            <Text style={styles.completionSubtitle}>
              Bạn đã hoàn thành tất cả {cooking.totalSteps} bước nấu ăn
            </Text>
            <Text style={styles.completionMessage}>
              Chúc mừng! Món {recipeTitle} của bạn đã sẵn sàng.
            </Text>
          </View>

          <Pressable
            onPress={handleClose}
            style={({ pressed }) => [
              styles.completionButton,
              pressed && styles.completionButtonPressed,
            ]}
          >
            <Text style={styles.completionButtonText}>Quay lại</Text>
          </Pressable>
        </SafeAreaView>
      </View>
    );
  }

  // Active Cooking Screen
  const currentStep = cooking.currentStep;
  if (!currentStep) return null;

  const stepImageUrl = getImageUrl(currentStep.image);
  const hasTimer = currentStep.duration && currentStep.duration > 0;
  const isTimerFinished = hasTimer && cooking.remainingSeconds === 0 && !cooking.isActive;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#1a1a1a', '#2d2d2d', '#1a1a1a']}
        style={StyleSheet.absoluteFill}
      />

      {/* Header */}
      <SafeAreaView edges={['top']} style={styles.header}>
        <Pressable onPress={handleClose} style={styles.closeButton}>
          <Ionicons name="close" size={28} color="#ffffff" />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.recipeTitle} numberOfLines={1}>
            {recipeTitle}
          </Text>
          <Text style={styles.stepIndicator}>
            Bước {currentStep.stepNumber} / {cooking.totalSteps}
          </Text>
        </View>
        <View style={styles.headerRight} />
      </SafeAreaView>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${cooking.progress}%` },
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          {Math.round(cooking.progress)}% hoàn thành
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Step Image */}
        {stepImageUrl && (
          <View style={styles.imageContainer}>
            <Image source={{ uri: stepImageUrl }} style={styles.stepImage} contentFit="cover" />
          </View>
        )}

        {/* Timer Section */}
        {hasTimer && (
          <View style={styles.timerContainer}>
            <View style={styles.timerCircle}>
              <Text style={styles.timerText}>
                {cooking.formatTime(cooking.remainingSeconds)}
              </Text>
              {isTimerFinished && (
                <View style={styles.timerFinishedBadge}>
                  <Ionicons name="checkmark" size={24} color="#22C55E" />
                </View>
              )}
            </View>
            {!isTimerFinished && (
              <Pressable
                onPress={handlePauseResume}
                style={({ pressed }) => [
                  styles.timerControlButton,
                  pressed && styles.timerControlButtonPressed,
                ]}
              >
                <Ionicons
                  name={cooking.isPaused ? 'play' : 'pause'}
                  size={24}
                  color="#ffffff"
                />
                <Text style={styles.timerControlText}>
                  {cooking.isPaused ? 'Tiếp tục' : 'Tạm dừng'}
                </Text>
              </Pressable>
            )}
          </View>
        )}

        {/* Step Description */}
        <View style={styles.descriptionContainer}>
          <Text style={styles.stepDescription}>{currentStep.description}</Text>
        </View>

        {/* Step List Preview */}
        <View style={styles.stepsPreviewContainer}>
          <Text style={styles.stepsPreviewTitle}>Tất cả các bước</Text>
          {steps
            .sort((a, b) => a.stepNumber - b.stepNumber)
            .map((step, index) => {
              const isCurrent = index === cooking.currentStepIndex;
              const isCompleted = cooking.completedSteps.has(index);
              const isPast = index < cooking.currentStepIndex;

              return (
                <View
                  key={step.id}
                  style={[
                    styles.stepPreviewItem,
                    isCurrent && styles.stepPreviewItemCurrent,
                    isCompleted && styles.stepPreviewItemCompleted,
                  ]}
                >
                  <View style={styles.stepPreviewNumber}>
                    {isCompleted ? (
                      <Ionicons name="checkmark" size={16} color="#ffffff" />
                    ) : (
                      <Text
                        style={[
                          styles.stepPreviewNumberText,
                          isCurrent && styles.stepPreviewNumberTextActive,
                        ]}
                      >
                        {step.stepNumber}
                      </Text>
                    )}
                  </View>
                  <Text
                    style={[
                      styles.stepPreviewText,
                      isCurrent && styles.stepPreviewTextActive,
                      isCompleted && styles.stepPreviewTextCompleted,
                    ]}
                    numberOfLines={1}
                  >
                    {step.description}
                  </Text>
                </View>
              );
            })}
        </View>
      </ScrollView>

      {/* Bottom Controls */}
      <SafeAreaView edges={['bottom']} style={styles.bottomControls}>
        <View style={styles.controlsRow}>
          {/* Previous Button */}
          <Pressable
            onPress={handlePreviousStep}
            disabled={cooking.currentStepIndex === 0}
            style={({ pressed }) => [
              styles.controlButton,
              styles.controlButtonSecondary,
              cooking.currentStepIndex === 0 && styles.controlButtonDisabled,
              pressed && styles.controlButtonPressed,
            ]}
          >
            <Ionicons
              name="chevron-back"
              size={20}
              color={cooking.currentStepIndex === 0 ? '#666' : '#ffffff'}
            />
            <Text
              style={[
                styles.controlButtonText,
                cooking.currentStepIndex === 0 && styles.controlButtonTextDisabled,
              ]}
            >
              Trước
            </Text>
          </Pressable>

          {/* Complete/Next Button */}
          <Pressable
            onPress={() => {
              if (isTimerFinished || !hasTimer) {
                // Complete current step if timer finished or no timer
                handleCompleteStep();
              } else {
                // Move to next step
                handleNextStep();
              }
            }}
            style={({ pressed }) => [
              styles.controlButton,
              styles.controlButtonPrimary,
              pressed && styles.controlButtonPressed,
            ]}
          >
            {isTimerFinished || !hasTimer ? (
              <>
                <Ionicons name="checkmark-circle" size={20} color="#ffffff" />
                <Text style={styles.controlButtonText}>
                  {cooking.currentStepIndex === cooking.totalSteps - 1
                    ? 'Hoàn thành'
                    : 'Hoàn thành bước'}
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.controlButtonText}>Bước tiếp</Text>
                <Ionicons name="chevron-forward" size={20} color="#ffffff" />
              </>
            )}
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    zIndex: 10,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 12,
  },
  recipeTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  stepIndicator: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 2,
  },
  headerRight: {
    width: 40,
  },
  progressContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FF6B00',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  imageContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH * 0.75,
    marginBottom: 24,
  },
  stepImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#1a1a1a',
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 32,
    paddingHorizontal: 16,
  },
  timerCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 4,
    borderColor: '#FF6B00',
    backgroundColor: 'rgba(255, 107, 0, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    position: 'relative',
  },
  timerText: {
    fontSize: 36,
    fontWeight: '700',
    color: '#ffffff',
  },
  timerFinishedBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#000000',
  },
  timerControlButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
  },
  timerControlButtonPressed: {
    opacity: 0.8,
  },
  timerControlText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#ffffff',
  },
  descriptionContainer: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  stepDescription: {
    fontSize: 20,
    fontWeight: '600',
    color: '#ffffff',
    lineHeight: 30,
    textAlign: 'center',
  },
  stepsPreviewContainer: {
    paddingHorizontal: 24,
  },
  stepsPreviewTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 16,
  },
  stepPreviewItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  stepPreviewItemCurrent: {
    backgroundColor: 'rgba(255, 107, 0, 0.2)',
    borderWidth: 1,
    borderColor: '#FF6B00',
  },
  stepPreviewItemCompleted: {
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
  },
  stepPreviewNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stepPreviewNumberText: {
    fontSize: 14,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.5)',
  },
  stepPreviewNumberTextActive: {
    color: '#FF6B00',
  },
  stepPreviewText: {
    flex: 1,
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  stepPreviewTextActive: {
    color: '#ffffff',
    fontWeight: '600',
  },
  stepPreviewTextCompleted: {
    color: 'rgba(34, 197, 94, 0.8)',
    textDecorationLine: 'line-through',
  },
  bottomControls: {
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    paddingTop: 16,
    paddingBottom: 8,
    paddingHorizontal: 16,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  controlButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
  },
  controlButtonPrimary: {
    backgroundColor: '#FF6B00',
  },
  controlButtonSecondary: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  controlButtonDisabled: {
    opacity: 0.3,
  },
  controlButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  controlButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  controlButtonTextDisabled: {
    color: '#666',
  },
  // Completion Screen Styles
  completionContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  completionContent: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  completionIcon: {
    marginBottom: 32,
  },
  completionTitle: {
    fontSize: 36,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 16,
  },
  completionSubtitle: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: 8,
  },
  completionMessage: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    marginTop: 8,
  },
  completionButton: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 24,
    marginTop: 32,
  },
  completionButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  completionButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FF6B00',
  },
});

