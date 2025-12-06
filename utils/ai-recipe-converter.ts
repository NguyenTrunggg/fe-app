/**
 * Helper functions to convert AI Recipe format to CreateRecipeRequest format
 */

import type { AiRecipe, AiRecipeIngredient, AiRecipeStep } from '@/types/search.types';
import type {
  CreateRecipeRequest,
  CreateRecipeIngredient,
  CreateRecipeStep,
  RecipeDifficulty,
} from '@/types/recipe.types';
import type { Ingredient } from '@/types/catalog.types';

/**
 * Convert AI recipe ingredients to CreateRecipeRequest ingredients
 * Note: ingredientId needs to be matched from catalog, so we return partial format
 */
export function convertAiIngredientsToCreateFormat(
  aiIngredients: AiRecipeIngredient[],
  ingredientCatalog: Ingredient[]
): (CreateRecipeIngredient & { ingredientName?: string })[] {
  return aiIngredients.map((aiIng) => {
    // Try to find matching ingredient in catalog by name
    const matchedIngredient = ingredientCatalog.find(
      (ing) => ing.name.toLowerCase().trim() === aiIng.name.toLowerCase().trim()
    );

    return {
      ingredientId: matchedIngredient?.id || '', // Empty if not found, user will need to select
      quantity: parseFloat(aiIng.amount) || 0,
      unit: aiIng.unit || '',
      ingredientName: aiIng.name, // Keep original name for display
    };
  });
}

/**
 * Convert AI recipe steps to CreateRecipeRequest steps
 */
export function convertAiStepsToCreateFormat(aiSteps: AiRecipeStep[]): CreateRecipeStep[] {
  return aiSteps.map((aiStep) => ({
    stepNumber: aiStep.order,
    description: aiStep.description,
    // AI steps don't have image or duration, so leave undefined
  }));
}

/**
 * Convert AI recipe difficulty to RecipeDifficulty
 */
export function convertAiDifficulty(
  aiDifficulty?: 'EASY' | 'MEDIUM' | 'HARD'
): RecipeDifficulty {
  return aiDifficulty || 'MEDIUM';
}

/**
 * Convert AI recipe to CreateRecipeRequest format
 * Note: categoryId and image need to be provided separately
 */
export function convertAiRecipeToCreateRequest(
  aiRecipe: AiRecipe,
  ingredientCatalog: Ingredient[],
  categoryId: string,
  prepTime?: number,
  image?: string
): Omit<CreateRecipeRequest, 'categoryId' | 'image'> & {
  categoryId: string;
  image?: string;
} {
  return {
    title: aiRecipe.title,
    description: aiRecipe.description,
    categoryId,
    prepTime: prepTime || 0, // AI recipe only has cookingTime, prepTime defaults to 0
    cookTime: aiRecipe.cookingTime,
    difficulty: convertAiDifficulty(aiRecipe.difficulty),
    servings: aiRecipe.servings,
    ingredients: convertAiIngredientsToCreateFormat(aiRecipe.ingredients, ingredientCatalog).map(
      (ing) => ({
        ingredientId: ing.ingredientId,
        quantity: ing.quantity,
        unit: ing.unit,
        notes: ing.ingredientName, // Store original name in notes if ingredientId not found
      })
    ),
    steps: convertAiStepsToCreateFormat(aiRecipe.steps),
    image,
  };
}

