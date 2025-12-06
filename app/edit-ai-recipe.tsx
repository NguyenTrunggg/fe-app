/**
 * Edit AI Recipe Screen
 * Cho phép user chỉnh sửa công thức AI và gửi cho admin duyệt
 */

import { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAuth } from '@/contexts/AuthContext';

export const options = {
  headerShown: false,
};

import { AuthTextField } from '@/components/auth/AuthTextField';
import { AuthButton } from '@/components/auth/AuthButton';
import { AuthBanner } from '@/components/auth/AuthBanner';
import {
  FormSection,
  ImageUploadField,
  SelectField,
  IngredientItem,
  StepItem,
  SelectFieldModal,
} from '@/components/recipe-form';

import { useCreateRecipe, useSaveDraft } from '@/hooks/use-create-recipe';
import { useCategories } from '@/hooks/use-categories';
import { useIngredients } from '@/hooks/use-ingredients';

import type {
  CreateRecipeRequest,
  CreateRecipeIngredient,
  CreateRecipeStep,
  RecipeDifficulty,
} from '@/types/recipe.types';
import type { Ingredient } from '@/types/catalog.types';
import { convertAiIngredientsToCreateFormat } from '@/utils/ai-recipe-converter';
import type { AiRecipe } from '@/types/search.types';

const DIFFICULTY_OPTIONS = [
  { value: 'EASY', label: 'Dễ' },
  { value: 'MEDIUM', label: 'Trung bình' },
  { value: 'HARD', label: 'Khó' },
] as const;

interface FormErrors {
  general?: string;
  title?: string;
  categoryId?: string;
  prepTime?: string;
  cookTime?: string;
  difficulty?: string;
  servings?: string;
  ingredients?: Record<number, string>;
  steps?: Record<number, string>;
  image?: string;
}

export default function EditAiRecipeScreen() {
  const params = useLocalSearchParams<{ recipe?: string }>();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  // Parse AI recipe from params
  const [aiRecipe, setAiRecipe] = useState<AiRecipe | null>(null);
  const [isLoadingRecipe, setIsLoadingRecipe] = useState(true);

  useEffect(() => {
    if (params.recipe) {
      try {
        const parsed = JSON.parse(params.recipe) as AiRecipe;
        console.log('[EditAiRecipe] Parsed recipe from params:', parsed);
        setAiRecipe(parsed);
      } catch (e) {
        console.error('[EditAiRecipe] Failed to parse AI recipe:', e, params.recipe);
        Alert.alert('Lỗi', 'Không thể tải công thức AI. Vui lòng thử lại.');
        router.back();
      } finally {
        setIsLoadingRecipe(false);
      }
    } else {
      console.warn('[EditAiRecipe] No recipe param provided');
      setIsLoadingRecipe(false);
    }
  }, [params.recipe]);

  // Kiểm tra đăng nhập
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/(auth)/login');
    }
  }, [isAuthenticated, authLoading]);

  // API hooks
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();
  const { data: ingredientsCatalog = [], isLoading: ingredientsLoading } = useIngredients();
  const createMutation = useCreateRecipe();
  const saveDraftMutation = useSaveDraft();

  // Initialize form state from AI recipe
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [prepTime, setPrepTime] = useState('');
  const [cookTime, setCookTime] = useState('');
  const [difficulty, setDifficulty] = useState<RecipeDifficulty | undefined>();
  const [servings, setServings] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [ingredients, setIngredients] = useState<(CreateRecipeIngredient & { ingredientName?: string })[]>([]);
  const [steps, setSteps] = useState<CreateRecipeStep[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [selectedIngredientIndex, setSelectedIngredientIndex] = useState<number | null>(null);
  const [showIngredientModal, setShowIngredientModal] = useState(false);

  // Initialize form from AI recipe
  useEffect(() => {
    if (aiRecipe) {
      console.log('[EditAiRecipe] Filling form with AI recipe:', aiRecipe);
      
      // Fill basic fields immediately (don't wait for ingredientsCatalog)
      setTitle(aiRecipe.title || '');
      setDescription(aiRecipe.description || '');
      setCookTime(aiRecipe.cookingTime?.toString() || '');
      setDifficulty(aiRecipe.difficulty || 'MEDIUM');
      setServings(aiRecipe.servings?.toString() || '');
      setPrepTime('0'); // AI recipe doesn't have prepTime, default to 0

      // Convert AI steps immediately
      const convertedSteps = aiRecipe.steps?.map((step) => ({
        stepNumber: step.order,
        description: step.description,
      })) || [];
      setSteps(convertedSteps);

      // Convert ingredients when catalog is ready
      if (ingredientsCatalog.length > 0) {
        const convertedIngredients = convertAiIngredientsToCreateFormat(
          aiRecipe.ingredients || [],
          ingredientsCatalog
        );
        setIngredients(convertedIngredients);
        console.log('[EditAiRecipe] Converted ingredients:', convertedIngredients);
      } else {
        // If catalog not ready, create placeholder ingredients with names
        const placeholderIngredients = (aiRecipe.ingredients || []).map((aiIng) => ({
          ingredientId: '', // Will need to be selected
          quantity: parseFloat(aiIng.amount) || 0,
          unit: aiIng.unit || '',
          ingredientName: aiIng.name, // Keep name for display
        }));
        setIngredients(placeholderIngredients);
        console.log('[EditAiRecipe] Created placeholder ingredients:', placeholderIngredients);
      }
    }
  }, [aiRecipe, ingredientsCatalog]);

  // Category options
  const categoryOptions = categories.map((cat) => ({
    value: cat.id,
    label: cat.name,
  }));

  // Validation
  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!title.trim()) {
      newErrors.title = 'Vui lòng nhập tên món ăn';
    } else if (title.length > 100) {
      newErrors.title = 'Tên món ăn không được vượt quá 100 ký tự';
    }

    if (description && description.length > 500) {
      newErrors.general = 'Mô tả không được vượt quá 500 ký tự';
    }

    if (!categoryId) {
      newErrors.categoryId = 'Vui lòng chọn danh mục';
    }

    const prepTimeNum = parseInt(prepTime);
    if (!prepTime || isNaN(prepTimeNum) || prepTimeNum < 0) {
      newErrors.prepTime = 'Vui lòng nhập thời gian chuẩn bị (phút)';
    }

    const cookTimeNum = parseInt(cookTime);
    if (!cookTime || isNaN(cookTimeNum) || cookTimeNum <= 0) {
      newErrors.cookTime = 'Vui lòng nhập thời gian nấu (phút)';
    }

    if (!difficulty) {
      newErrors.difficulty = 'Vui lòng chọn độ khó';
    }

    const servingsNum = parseInt(servings);
    if (!servings || isNaN(servingsNum) || servingsNum <= 0) {
      newErrors.servings = 'Vui lòng nhập số khẩu phần';
    }

    if (ingredients.length < 3) {
      newErrors.general = 'Vui lòng thêm ít nhất 3 nguyên liệu';
    }

    ingredients.forEach((ing, index) => {
      if (!ing.ingredientId) {
        newErrors.ingredients = { ...newErrors.ingredients, [index]: 'Vui lòng chọn nguyên liệu' };
      }
      if (!ing.quantity || ing.quantity <= 0) {
        newErrors.ingredients = {
          ...newErrors.ingredients,
          [index]: newErrors.ingredients?.[index] || 'Vui lòng nhập số lượng',
        };
      }
      if (!ing.unit?.trim()) {
        newErrors.ingredients = {
          ...newErrors.ingredients,
          [index]: newErrors.ingredients?.[index] || 'Vui lòng nhập đơn vị',
        };
      }
    });

    if (steps.length < 3) {
      newErrors.general = 'Vui lòng thêm ít nhất 3 bước thực hiện';
    }

    steps.forEach((step, index) => {
      if (!step.description?.trim()) {
        newErrors.steps = { ...newErrors.steps, [index]: 'Vui lòng nhập mô tả bước' };
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handlers
  const handleAddIngredient = () => {
    setIngredients([
      ...ingredients,
      {
        ingredientId: '',
        quantity: 0,
        unit: '',
        ingredientName: undefined,
      },
    ]);
  };

  const handleRemoveIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const handleUpdateIngredient = (index: number, updates: Partial<CreateRecipeIngredient>) => {
    const newIngredients = [...ingredients];
    newIngredients[index] = { ...newIngredients[index], ...updates };
    setIngredients(newIngredients);
  };

  const handleSelectIngredient = (index: number) => {
    setSelectedIngredientIndex(index);
    setShowIngredientModal(true);
  };

  const handleIngredientSelected = (ingredientId: string) => {
    if (selectedIngredientIndex !== null) {
      const selectedIngredient = ingredientsCatalog.find((ing) => ing.id === ingredientId);
      if (selectedIngredient) {
        handleUpdateIngredient(selectedIngredientIndex, {
          ingredientId,
          ingredientName: selectedIngredient.name,
        });
      }
    }
    setShowIngredientModal(false);
    setSelectedIngredientIndex(null);
  };

  // Ingredient options for modal
  const ingredientOptions = ingredientsCatalog.map((ing) => ({
    value: ing.id,
    label: ing.name,
  }));

  const handleAddStep = () => {
    setSteps([
      ...steps,
      {
        stepNumber: steps.length + 1,
        description: '',
      },
    ]);
  };

  const handleRemoveStep = (index: number) => {
    const newSteps = steps.filter((_, i) => i !== index).map((step, i) => ({
      ...step,
      stepNumber: i + 1,
    }));
    setSteps(newSteps);
  };

  const handleUpdateStep = (index: number, updates: Partial<CreateRecipeStep>) => {
    const newSteps = [...steps];
    newSteps[index] = { ...newSteps[index], ...updates };
    setSteps(newSteps);
  };

  const handleMoveStep = (index: number, direction: 'up' | 'down') => {
    const newSteps = [...steps];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newSteps.length) return;

    [newSteps[index], newSteps[targetIndex]] = [newSteps[targetIndex], newSteps[index]];
    newSteps.forEach((step, i) => {
      step.stepNumber = i + 1;
    });
    setSteps(newSteps);
  };

  const handleSubmit = async () => {
    if (!validate()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      const data: CreateRecipeRequest = {
        title: title.trim(),
        description: description.trim() || undefined,
        categoryId: categoryId!,
        prepTime: parseInt(prepTime),
        cookTime: parseInt(cookTime),
        difficulty: difficulty!,
        servings: parseInt(servings),
        ingredients: ingredients.map((ing) => ({
          ingredientId: ing.ingredientId,
          quantity: ing.quantity,
          unit: ing.unit,
          notes: ing.notes,
        })),
        steps: steps.map((step) => ({
          stepNumber: step.stepNumber,
          description: step.description,
          image: step.image,
          duration: step.duration,
        })),
        image: image || undefined,
      };

      await createMutation.mutateAsync(data);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      Alert.alert(
        'Thành công',
        'Công thức đã được gửi duyệt thành công! Bạn sẽ nhận được thông báo khi admin duyệt xong.',
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setErrors({
        general: error?.response?.data?.message || 'Không thể tạo công thức. Vui lòng thử lại.',
      });
    }
  };

  const handleSaveDraft = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      const data = {
        title: title.trim() || undefined,
        description: description.trim() || undefined,
        categoryId: categoryId || undefined,
        prepTime: prepTime ? parseInt(prepTime) : undefined,
        cookTime: cookTime ? parseInt(cookTime) : undefined,
        difficulty: difficulty || undefined,
        servings: servings ? parseInt(servings) : undefined,
        ingredients: ingredients.length > 0 ? ingredients.map((ing) => ({
          ingredientId: ing.ingredientId,
          quantity: ing.quantity,
          unit: ing.unit,
          notes: ing.notes,
        })) : undefined,
        steps: steps.length > 0 ? steps.map((step) => ({
          stepNumber: step.stepNumber,
          description: step.description,
          image: step.image,
          duration: step.duration,
        })) : undefined,
        image: image || undefined,
      };

      await saveDraftMutation.mutateAsync(data);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Thành công', 'Đã lưu nháp thành công');
    } catch (error: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Lỗi', error?.response?.data?.message || 'Không thể lưu nháp. Vui lòng thử lại.');
    }
  };

  // Loading states
  if (authLoading || isLoadingRecipe || categoriesLoading || ingredientsLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF7A18" />
        </View>
      </SafeAreaView>
    );
  }

  if (!isAuthenticated || !aiRecipe) {
    return null;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#2F4858" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Chỉnh sửa công thức AI</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.aiBadgeContainer}>
            <View style={styles.aiBadge}>
              <Ionicons name="sparkles" size={16} color="#FF7A18" />
              <Text style={styles.aiBadgeText}>Công thức từ AI</Text>
            </View>
            <Text style={styles.aiHint}>
              Vui lòng kiểm tra và chỉnh sửa công thức trước khi gửi duyệt
            </Text>
          </View>

          {errors.general && <AuthBanner message={errors.general} variant="error" />}

          {/* Thông tin cơ bản */}
          <FormSection title="Thông tin cơ bản">
            <AuthTextField
              label="Tên món ăn *"
              value={title}
              onChangeText={(text) => {
                setTitle(text);
                if (errors.title) setErrors({ ...errors, title: undefined });
              }}
              errorMessage={errors.title}
              placeholder="Nhập tên món ăn"
              maxLength={100}
            />

            <AuthTextField
              label="Mô tả ngắn"
              value={description}
              onChangeText={setDescription}
              placeholder="Mô tả ngắn về món ăn"
              multiline
              numberOfLines={3}
              maxLength={500}
            />

            <ImageUploadField
              label="Ảnh đại diện"
              value={image}
              onChange={(uri) => {
                setImage(uri);
                if (errors.image) setErrors({ ...errors, image: undefined });
              }}
              errorMessage={errors.image}
            />

            <SelectField
              label="Danh mục *"
              value={categoryId}
              options={categoryOptions}
              onSelect={setCategoryId}
              placeholder="Chọn danh mục"
              errorMessage={errors.categoryId}
              icon="restaurant-outline"
            />
          </FormSection>

          {/* Thông tin nấu ăn */}
          <FormSection title="Thông tin nấu ăn">
            <View style={styles.row}>
              <View style={styles.halfWidth}>
                <AuthTextField
                  label="Thời gian chuẩn bị (phút) *"
                  value={prepTime}
                  onChangeText={(text) => {
                    setPrepTime(text);
                    if (errors.prepTime) setErrors({ ...errors, prepTime: undefined });
                  }}
                  errorMessage={errors.prepTime}
                  placeholder="0"
                  keyboardType="number-pad"
                />
              </View>
              <View style={styles.halfWidth}>
                <AuthTextField
                  label="Thời gian nấu (phút) *"
                  value={cookTime}
                  onChangeText={(text) => {
                    setCookTime(text);
                    if (errors.cookTime) setErrors({ ...errors, cookTime: undefined });
                  }}
                  errorMessage={errors.cookTime}
                  placeholder="0"
                  keyboardType="number-pad"
                />
              </View>
            </View>

            <SelectField
              label="Độ khó *"
              value={difficulty}
              options={DIFFICULTY_OPTIONS}
              onSelect={(value) => {
                setDifficulty(value as RecipeDifficulty);
                if (errors.difficulty) setErrors({ ...errors, difficulty: undefined });
              }}
              placeholder="Chọn độ khó"
              errorMessage={errors.difficulty}
              icon="bar-chart-outline"
            />

            <AuthTextField
              label="Khẩu phần ăn (số người) *"
              value={servings}
              onChangeText={(text) => {
                setServings(text);
                if (errors.servings) setErrors({ ...errors, servings: undefined });
              }}
              errorMessage={errors.servings}
              placeholder="1"
              keyboardType="number-pad"
            />
          </FormSection>

          {/* Nguyên liệu */}
          <FormSection title="Nguyên liệu" subtitle="Tối thiểu 3 nguyên liệu">
            {ingredients.map((ingredient, index) => (
              <IngredientItem
                key={index}
                ingredient={ingredient}
                index={index}
                onRemove={() => handleRemoveIngredient(index)}
                onUpdate={(updates) => handleUpdateIngredient(index, updates)}
                onSelectIngredient={() => handleSelectIngredient(index)}
                error={errors.ingredients?.[index]}
              />
            ))}
            <TouchableOpacity style={styles.addButton} onPress={handleAddIngredient}>
              <Ionicons name="add-circle-outline" size={24} color="#FF7A18" />
              <Text style={styles.addButtonText}>Thêm nguyên liệu</Text>
            </TouchableOpacity>
          </FormSection>

          {/* Ingredient Selection Modal */}
          <SelectFieldModal
            visible={showIngredientModal}
            title="Chọn nguyên liệu"
            options={ingredientOptions}
            selectedValue={selectedIngredientIndex !== null ? ingredients[selectedIngredientIndex]?.ingredientId : undefined}
            onSelect={handleIngredientSelected}
            onClose={() => {
              setShowIngredientModal(false);
              setSelectedIngredientIndex(null);
            }}
          />

          {/* Các bước thực hiện */}
          <FormSection title="Các bước thực hiện" subtitle="Tối thiểu 3 bước">
            {steps.map((step, index) => (
              <StepItem
                key={index}
                step={step}
                index={index}
                onRemove={() => handleRemoveStep(index)}
                onUpdate={(updates) => handleUpdateStep(index, updates)}
                onMoveUp={index > 0 ? () => handleMoveStep(index, 'up') : undefined}
                onMoveDown={index < steps.length - 1 ? () => handleMoveStep(index, 'down') : undefined}
                canMoveUp={index > 0}
                canMoveDown={index < steps.length - 1}
                error={errors.steps?.[index]}
              />
            ))}
            <TouchableOpacity style={styles.addButton} onPress={handleAddStep}>
              <Ionicons name="add-circle-outline" size={24} color="#FF7A18" />
              <Text style={styles.addButtonText}>Thêm bước</Text>
            </TouchableOpacity>
          </FormSection>

          {/* Action Buttons */}
          <View style={styles.actions}>
            <AuthButton
              title="Lưu nháp"
              onPress={handleSaveDraft}
              variant="secondary"
              disabled={saveDraftMutation.isPending}
              loading={saveDraftMutation.isPending}
            />
            <AuthButton
              title="Gửi duyệt"
              onPress={handleSubmit}
              disabled={createMutation.isPending}
              loading={createMutation.isPending}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFF6EF',
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#FFE0C8',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2F4858',
  },
  headerSpacer: {
    width: 32,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 24,
    paddingBottom: 32,
  },
  aiBadgeContainer: {
    backgroundColor: '#FFE4D6',
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    gap: 6,
  },
  aiBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FF7A18',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  aiHint: {
    fontSize: 14,
    color: '#6C7483',
    lineHeight: 20,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FFE0C8',
    borderRadius: 16,
    backgroundColor: '#FFF9F4',
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FF7A18',
  },
  actions: {
    gap: 12,
    marginTop: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF6EF',
  },
});

