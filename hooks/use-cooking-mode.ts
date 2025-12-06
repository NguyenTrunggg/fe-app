/**
 * Hook for Cooking Mode - Quản lý state khi nấu theo từng bước
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { RecipeStep } from '@/types/recipe.types';
import * as Haptics from 'expo-haptics';

interface CookingModeState {
  currentStepIndex: number;
  remainingSeconds: number;
  isActive: boolean;
  isPaused: boolean;
  completedSteps: Set<number>;
  allStepsCompleted: boolean;
}

interface UseCookingModeReturn extends CookingModeState {
  currentStep: RecipeStep | null;
  totalSteps: number;
  progress: number; // 0-100
  start: () => void;
  pause: () => void;
  resume: () => void;
  nextStep: () => void;
  previousStep: () => void;
  completeStep: () => void;
  reset: () => void;
  formatTime: (seconds: number) => string;
}

export const useCookingMode = (steps: RecipeStep[]): UseCookingModeReturn => {
  const sortedSteps = [...steps].sort((a, b) => a.stepNumber - b.stepNumber);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const [state, setState] = useState<CookingModeState>({
    currentStepIndex: 0,
    remainingSeconds: sortedSteps[0]?.duration ? sortedSteps[0].duration * 60 : 0,
    isActive: false,
    isPaused: false,
    completedSteps: new Set(),
    allStepsCompleted: false,
  });

  // Timer effect
  useEffect(() => {
    if (state.isActive && !state.isPaused && state.remainingSeconds > 0) {
      intervalRef.current = setInterval(() => {
        setState((prev) => {
          if (prev.remainingSeconds <= 1) {
            // Timer finished
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            return {
              ...prev,
              remainingSeconds: 0,
              isActive: false,
            };
          }
          return {
            ...prev,
            remainingSeconds: prev.remainingSeconds - 1,
          };
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [state.isActive, state.isPaused, state.remainingSeconds]);

  const currentStep = sortedSteps[state.currentStepIndex] || null;
  const totalSteps = sortedSteps.length;
  const progress = totalSteps > 0 ? (state.completedSteps.size / totalSteps) * 100 : 0;

  const start = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const firstStep = sortedSteps[0];
    const hasDuration = firstStep?.duration && firstStep.duration > 0;
    setState({
      currentStepIndex: 0,
      remainingSeconds: hasDuration ? firstStep.duration * 60 : 0,
      isActive: hasDuration, // Only start timer if step has duration
      isPaused: false,
      completedSteps: new Set(),
      allStepsCompleted: false,
    });
  }, [sortedSteps]);

  const pause = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setState((prev) => ({ ...prev, isPaused: true }));
  }, []);

  const resume = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setState((prev) => ({ ...prev, isPaused: false }));
  }, []);

  const nextStep = useCallback(() => {
    if (state.currentStepIndex < sortedSteps.length - 1) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const nextIndex = state.currentStepIndex + 1;
      const nextStep = sortedSteps[nextIndex];
      const hasDuration = nextStep?.duration && nextStep.duration > 0;
      setState((prev) => ({
        ...prev,
        currentStepIndex: nextIndex,
        remainingSeconds: hasDuration ? nextStep.duration * 60 : 0,
        isActive: hasDuration, // Only start timer if step has duration
        isPaused: false,
      }));
    }
  }, [state.currentStepIndex, sortedSteps]);

  const previousStep = useCallback(() => {
    if (state.currentStepIndex > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const prevIndex = state.currentStepIndex - 1;
      const prevStep = sortedSteps[prevIndex];
      const hasDuration = prevStep?.duration && prevStep.duration > 0;
      setState((prev) => ({
        ...prev,
        currentStepIndex: prevIndex,
        remainingSeconds: hasDuration ? prevStep.duration * 60 : 0,
        isActive: hasDuration, // Only start timer if step has duration
        isPaused: false,
      }));
    }
  }, [state.currentStepIndex, sortedSteps]);

  const completeStep = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setState((prev) => {
      const newCompleted = new Set(prev.completedSteps);
      newCompleted.add(prev.currentStepIndex);
      const allCompleted = newCompleted.size === sortedSteps.length;

      if (allCompleted) {
        // All steps completed
        return {
          ...prev,
          completedSteps: newCompleted,
          allStepsCompleted: true,
          isActive: false,
          isPaused: false,
        };
      }

      // Move to next step if available
      if (prev.currentStepIndex < sortedSteps.length - 1) {
        const nextIndex = prev.currentStepIndex + 1;
        const nextStep = sortedSteps[nextIndex];
        const hasDuration = nextStep?.duration && nextStep.duration > 0;
        return {
          ...prev,
          currentStepIndex: nextIndex,
          remainingSeconds: hasDuration ? nextStep.duration * 60 : 0,
          isActive: hasDuration, // Only start timer if step has duration
          isPaused: false,
          completedSteps: newCompleted,
        };
      }

      return {
        ...prev,
        completedSteps: newCompleted,
        isActive: false,
      };
    });
  }, [sortedSteps]);

  const reset = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const firstStep = sortedSteps[0];
    setState({
      currentStepIndex: 0,
      remainingSeconds: firstStep?.duration ? firstStep.duration * 60 : 0,
      isActive: false,
      isPaused: false,
      completedSteps: new Set(),
      allStepsCompleted: false,
    });
  }, [sortedSteps]);

  const formatTime = useCallback((seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins > 0) {
      return secs > 0 ? `${mins}:${secs.toString().padStart(2, '0')}` : `${mins} phút`;
    }
    return `${secs} giây`;
  }, []);

  return {
    ...state,
    currentStep,
    totalSteps,
    progress,
    start,
    pause,
    resume,
    nextStep,
    previousStep,
    completeStep,
    reset,
    formatTime,
  };
};

