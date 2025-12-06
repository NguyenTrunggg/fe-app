/**
 * Hook for UC2.3: AI Recipe Generation
 * Quản lý state và logic cho việc tạo công thức bằng AI
 */

import { searchService } from '@/services/search.service';
import {
  AiGenerateRecipeOptions,
  AiGenerateRecipeRequest,
  AiRecipeResponse,
  AiRecipeStep
} from '@/types/search.types';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Map stream data format (có instructions array) sang FE format (có steps array)
 */
function mapStreamDataToRecipe(streamData: any): AiRecipeResponse {
  // Stream data có thể có format khác với response thông thường
  // Có thể là: streamData.data.recipe hoặc streamData.recipe
  const data = streamData.data || streamData;
  const recipe = data.recipe || data;
  
  // Map instructions array thành steps array
  let steps: AiRecipeStep[] = [];
  if (recipe.instructions && Array.isArray(recipe.instructions)) {
    // Stream format: instructions là array of strings
    steps = recipe.instructions.map((instruction: string, index: number) => ({
      order: index + 1,
      description: instruction,
    }));
  } else if (recipe.steps && Array.isArray(recipe.steps)) {
    // Normal format: đã có steps array
    steps = recipe.steps;
  }

  return {
    sessionId: data.sessionId || streamData.sessionId || '',
    recipe: {
      title: recipe.title || '',
      description: recipe.description || '',
      ingredients: recipe.ingredients || [],
      steps,
      cookingTime: recipe.cookingTime || 0,
      servings: recipe.servings || 1,
      difficulty: recipe.difficulty,
      dietaryPreference: recipe.dietaryPreference,
    },
    warnings: data.warnings || streamData.warnings,
  };
}

interface UseAiRecipeState {
  // Input
  ingredients: string[];
  options: AiGenerateRecipeOptions | undefined;
  
  // Result
  recipe: AiRecipeResponse | null;
  sessionId: string | null;
  
  // Progress
  progress: number;
  progressMessage: string;
  stage: 'idle' | 'validating' | 'generating' | 'parsing' | 'complete' | 'error';
  
  // UI state
  isGenerating: boolean;
  error: string | null;
  warnings: string[];
}

interface UseAiRecipeReturn extends UseAiRecipeState {
  // Actions
  setIngredients: (ingredients: string[]) => void;
  setOptions: (options: AiGenerateRecipeOptions | undefined) => void;
  generate: (useStreaming?: boolean) => Promise<void>;
  generateVariation: (sessionRef: string) => Promise<void>;
  reset: () => void;
  clearError: () => void;
}

const initialState: UseAiRecipeState = {
  ingredients: [],
  options: undefined,
  recipe: null,
  sessionId: null,
  progress: 0,
  progressMessage: '',
  stage: 'idle',
  isGenerating: false,
  error: null,
  warnings: [],
};

export const useAiRecipe = (): UseAiRecipeReturn => {
  const [state, setState] = useState<UseAiRecipeState>(initialState);
  const abortControllerRef = useRef<AbortController | null>(null);

  const setIngredients = useCallback((ingredients: string[]) => {
    setState((prev) => ({ ...prev, ingredients }));
  }, []);

  const setOptions = useCallback((options: AiGenerateRecipeOptions | undefined) => {
    setState((prev) => ({ ...prev, options }));
  }, []);

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  const generate = useCallback(
    async (useStreaming = false) => {
      if (state.ingredients.length < 2) {
        setState((prev) => ({
          ...prev,
          error: 'Vui lòng chọn ít nhất 2 nguyên liệu để tạo công thức',
        }));
        return;
      }

      // Abort previous request if any
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      setState((prev) => ({
        ...prev,
        isGenerating: true,
        error: null,
        progress: 0,
        progressMessage: 'Đang chuẩn bị...',
        stage: 'validating',
        recipe: null,
        sessionId: null,
        warnings: [],
      }));

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      try {
        const request: AiGenerateRecipeRequest = {
          ingredients: state.ingredients,
          options: state.options,
          fromEmptyIngredientSearch: true, // Must be true per business rule
        };

        if (useStreaming) {
          // Try streaming version with fallback
          try {
            let lastProgress = 0;
            let lastMessage = 'Đang khởi tạo AI...';

            for await (const event of searchService.generateAiRecipeStream(request)) {
              if (abortController.signal.aborted) {
                return;
              }

              // Ignore 'connected' event
              if (event.type === 'connected') {
                continue;
              }

              if (event.type === 'progress') {
                const currentProgress = event.progress ?? lastProgress;
                
                // Nếu stage = complete và có data, lấy data ngay lập tức
                if (event.stage === 'complete' && event.data) {
                  const mappedRecipe = mapStreamDataToRecipe(event.data);
                  setState((prev) => ({
                    ...prev,
                    isGenerating: false,
                    recipe: mappedRecipe,
                    sessionId: mappedRecipe.sessionId,
                    progress: 100,
                    progressMessage: 'Hoàn thành!',
                    stage: 'complete',
                    warnings: mappedRecipe.warnings ?? [],
                  }));
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  return;
                }
                
                // Chỉ cập nhật nếu progress tăng hoặc bằng (bỏ qua nếu giảm)
                if (currentProgress >= lastProgress) {
                  setState((prev) => ({
                    ...prev,
                    progress: currentProgress,
                    progressMessage: event.message ?? lastMessage,
                    stage: event.stage ?? prev.stage,
                  }));
                  lastProgress = currentProgress;
                  lastMessage = event.message ?? lastMessage;
                }
                // Nếu progress giảm, bỏ qua (không cập nhật state)
              } else if (event.type === 'error') {
                setState((prev) => ({
                  ...prev,
                  isGenerating: false,
                  error: event.error ?? event.message ?? 'Đã xảy ra lỗi khi tạo công thức',
                  stage: 'error',
                }));
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                return;
              } else if (event.type === 'done') {
                // Event 'done' chỉ là signal kết thúc stream, không có data
                // Data đã được xử lý ở progress event với stage='complete'
                // Nếu đến đây mà chưa có recipe, có thể stream đã kết thúc nhưng thiếu data
                setState((prev) => {
                  if (!prev.recipe) {
                    return {
                      ...prev,
                      isGenerating: false,
                      error: 'Stream đã kết thúc nhưng không nhận được dữ liệu công thức',
                      stage: 'error',
                    };
                  }
                  // Nếu đã có recipe, chỉ đảm bảo isGenerating = false
                  return {
                    ...prev,
                    isGenerating: false,
                  };
                });
                return;
              } else if (event.type === 'complete') {
                // Handle 'complete' event type (nếu có)
                const dataToMap = event.data || event;
                
                if (dataToMap && (dataToMap.data || dataToMap.recipe)) {
                  const mappedRecipe = mapStreamDataToRecipe(dataToMap);
                  setState((prev) => ({
                    ...prev,
                    isGenerating: false,
                    recipe: mappedRecipe,
                    sessionId: mappedRecipe.sessionId,
                    progress: 100,
                    progressMessage: 'Hoàn thành!',
                    stage: 'complete',
                    warnings: mappedRecipe.warnings ?? [],
                  }));
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  return;
                }
              }
            }
          } catch (streamError: any) {
            // Fallback to non-streaming if streaming fails
            console.warn('[useAiRecipe] Streaming failed, falling back to non-streaming:', streamError);
            
            // Update progress message
            setState((prev) => ({
              ...prev,
              progressMessage: 'Đang tạo công thức...',
              stage: 'generating',
            }));

            // Use non-streaming version
            const result = await searchService.generateAiRecipe(request);
            
            if (abortController.signal.aborted) {
              return;
            }

            setState((prev) => ({
              ...prev,
              isGenerating: false,
              recipe: result,
              sessionId: result.sessionId,
              progress: 100,
              progressMessage: 'Hoàn thành!',
              stage: 'complete',
              warnings: result.warnings ?? [],
            }));
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }
        } else {
          // Use non-streaming version with simulated progress
          // Simulate progress updates for better UX
          const progressSteps = [
            { progress: 10, message: 'Đang chuẩn bị nguyên liệu...', stage: 'validating' as const },
            { progress: 30, message: 'AI đang phân tích...', stage: 'generating' as const },
            { progress: 60, message: 'Đang tạo công thức...', stage: 'generating' as const },
            { progress: 80, message: 'Đang xử lý hướng dẫn...', stage: 'parsing' as const },
          ];

          // Simulate progress updates
          for (const step of progressSteps) {
            if (abortController.signal.aborted) return;
            
            setState((prev) => ({
              ...prev,
              progress: step.progress,
              progressMessage: step.message,
              stage: step.stage,
            }));
            
            // Wait a bit between updates
            await new Promise((resolve) => setTimeout(resolve, 500));
          }

          // Make the actual API call
          const result = await searchService.generateAiRecipe(request);
          
          if (abortController.signal.aborted) {
            return;
          }

          setState((prev) => ({
            ...prev,
            isGenerating: false,
            recipe: result,
            sessionId: result.sessionId,
            progress: 100,
            progressMessage: 'Hoàn thành!',
            stage: 'complete',
            warnings: result.warnings ?? [],
          }));
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      } catch (err: any) {
        if (abortController.signal.aborted) {
          return;
        }

        const errorMessage =
          err?.response?.data?.message ||
          err?.message ||
          'Đã xảy ra lỗi khi tạo công thức. Vui lòng thử lại.';

        setState((prev) => ({
          ...prev,
          isGenerating: false,
          error: errorMessage,
          stage: 'error',
        }));
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    },
    [state.ingredients, state.options]
  );

  const generateVariation = useCallback(
    async (sessionRef: string) => {
      if (state.ingredients.length < 2) {
        setState((prev) => ({
          ...prev,
          error: 'Vui lòng chọn ít nhất 2 nguyên liệu để tạo công thức',
        }));
        return;
      }

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      setState((prev) => ({
        ...prev,
        isGenerating: true,
        error: null,
        progress: 0,
        progressMessage: 'Đang tạo biến thể mới...',
        stage: 'generating',
      }));

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      try {
        const request: AiGenerateRecipeRequest = {
          ingredients: state.ingredients,
          options: state.options,
          sessionRef,
          fromEmptyIngredientSearch: true,
        };

        const result = await searchService.generateAiRecipe(request);

        if (abortController.signal.aborted) {
          return;
        }

        setState((prev) => ({
          ...prev,
          isGenerating: false,
          recipe: result,
          sessionId: result.sessionId,
          progress: 100,
          progressMessage: 'Hoàn thành!',
          stage: 'complete',
          warnings: result.warnings ?? [],
        }));
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (err: any) {
        if (abortController.signal.aborted) {
          return;
        }

        const errorMessage =
          err?.response?.data?.message ||
          err?.message ||
          'Đã xảy ra lỗi khi tạo biến thể. Vui lòng thử lại.';

        setState((prev) => ({
          ...prev,
          isGenerating: false,
          error: errorMessage,
          stage: 'error',
        }));
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    },
    [state.ingredients, state.options]
  );

  const reset = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setState(initialState);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    ...state,
    setIngredients,
    setOptions,
    generate,
    generateVariation,
    reset,
    clearError,
  };
};

