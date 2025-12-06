import { useMutation, useQueryClient } from '@tanstack/react-query';
import { recipeService } from '@/services/recipe.service';
import type { CreateRecipeRequest, SaveDraftRequest, RecipeDetail } from '@/types/recipe.types';
import { router } from 'expo-router';

/**
 * Hook to create a new recipe
 */
export const useCreateRecipe = () => {
  const queryClient = useQueryClient();

  return useMutation<RecipeDetail, Error, CreateRecipeRequest>({
    mutationFn: (data: CreateRecipeRequest) => recipeService.createRecipe(data),
    onSuccess: (data) => {
      // Invalidate recipes queries
      queryClient.invalidateQueries({ queryKey: ['recipes'] });
      queryClient.invalidateQueries({ queryKey: ['my-recipes'] });
      
      // Navigate to recipe detail or success screen
      // router.push(`/recipe/${data.id}`);
    },
  });
};

/**
 * Hook to save draft recipe
 */
export const useSaveDraft = () => {
  const queryClient = useQueryClient();

  return useMutation<RecipeDetail, Error, SaveDraftRequest>({
    mutationFn: (data: SaveDraftRequest) => recipeService.saveDraft(data),
    onSuccess: () => {
      // Invalidate my-recipes queries
      queryClient.invalidateQueries({ queryKey: ['my-recipes'] });
    },
  });
};


