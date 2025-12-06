import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { useAuth } from '@/contexts/AuthContext';
import { useSubmitReview } from '@/hooks/use-reviews';
import { StarRatingSelector } from './StarRatingSelector';
import { ReviewTagSelector } from './ReviewTagSelector';
import { AuthTextField } from '@/components/auth/AuthTextField';
import { AuthButton } from '@/components/auth/AuthButton';
import { ImageUploadField } from '@/components/recipe-form/ImageUploadField';
import { uploadImage } from '@/services/upload.service';

interface WriteReviewScreenProps {
  recipeId: string;
  recipeTitle?: string;
  existingReview?: {
    rating: number;
    comment?: string | null;
    tags?: string[];
    imageUrl?: string | null;
  } | null;
}

const MAX_COMMENT_LENGTH = 1000;

export const WriteReviewScreen = ({
  recipeId,
  recipeTitle,
  existingReview,
}: WriteReviewScreenProps) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, isAuthenticated } = useAuth();
  const { mutate: submitReview, isPending } = useSubmitReview();

  const [rating, setRating] = useState(existingReview?.rating || 0);
  const [comment, setComment] = useState(existingReview?.comment || '');
  const [tags, setTags] = useState<string[]>(existingReview?.tags || []);
  const [imageUri, setImageUri] = useState<string | null>(existingReview?.imageUrl || null);

  // Update form when existingReview is loaded (may load after initial render)
  useEffect(() => {
    if (existingReview) {
      setRating(existingReview.rating || 0);
      setComment(existingReview.comment || '');
      setTags(existingReview.tags || []);
      setImageUri(existingReview.imageUrl || null);
    }
  }, [existingReview]);
  const [errors, setErrors] = useState<{
    rating?: string;
    comment?: string;
    general?: string;
  }>({});
  const [uploadingImage, setUploadingImage] = useState(false);

  // Check authentication
  if (!isAuthenticated || !user) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#2F4858" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Đánh giá</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.authRequiredContainer}>
          <Ionicons name="lock-closed" size={48} color="#6C7483" />
          <Text style={styles.authRequiredTitle}>Đăng nhập yêu cầu</Text>
          <Text style={styles.authRequiredText}>
            Vui lòng đăng nhập để đánh giá công thức này
          </Text>
          <AuthButton
            title="Đăng nhập"
            onPress={() => router.push('/auth/login')}
            variant="primary"
          />
        </View>
      </View>
    );
  }

  const validateForm = (): boolean => {
    const newErrors: typeof errors = {};

    if (!rating || rating < 1 || rating > 5) {
      newErrors.rating = 'Vui lòng chọn số sao đánh giá (1-5 sao)';
    }

    if (comment.length > MAX_COMMENT_LENGTH) {
      newErrors.comment = `Bình luận không được vượt quá ${MAX_COMMENT_LENGTH} ký tự`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    try {
      let imageUrl: string | undefined;

      // Upload image if provided
      if (imageUri && !imageUri.startsWith('http')) {
        setUploadingImage(true);
        try {
          // Try to upload image
          imageUrl = await uploadImage(imageUri);
        } catch (error) {
          console.error('Image upload error:', error);
          // If upload fails, ask user if they want to proceed without image
          Alert.alert(
            'Lỗi upload ảnh',
            'Không thể upload ảnh. Bạn có muốn gửi đánh giá mà không có ảnh không?',
            [
              { text: 'Hủy', style: 'cancel', onPress: () => setUploadingImage(false) },
              {
                text: 'Gửi không ảnh',
                onPress: () => {
                  submitReviewData(undefined);
                },
              },
            ]
          );
          return;
        } finally {
          setUploadingImage(false);
        }
      } else if (imageUri && imageUri.startsWith('http')) {
        // Already a URL
        imageUrl = imageUri;
      }

      submitReviewData(imageUrl);
    } catch (error) {
      console.error('Submit review error:', error);
      setErrors({ general: 'Không thể gửi đánh giá. Vui lòng thử lại sau.' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const submitReviewData = (imageUrl?: string) => {
    submitReview(
      {
        recipeId,
        rating,
        comment: comment.trim() || undefined,
        tags: tags.length > 0 ? tags : undefined,
        imageUrl,
      },
      {
        onSuccess: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          // Navigate back with scrollToReviews param to auto-scroll to reviews section
          router.replace({
            pathname: `/recipe/${recipeId}`,
            params: { scrollToReviews: 'true' },
          });
          // Show success message briefly
          setTimeout(() => {
            Alert.alert(
              'Thành công',
              existingReview
                ? 'Đánh giá của bạn đã được cập nhật!'
                : 'Cảm ơn bạn đã đánh giá! Đánh giá của bạn đã được đăng.'
            );
          }, 300);
        },
        onError: (error: any) => {
          const message =
            error?.response?.data?.message ||
            'Không thể gửi đánh giá. Vui lòng thử lại sau.';
          setErrors({ general: message });
        },
      }
    );
  };

  const commentLength = comment.length;
  const remainingChars = MAX_COMMENT_LENGTH - commentLength;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#2F4858" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {existingReview ? 'Cập nhật đánh giá' : 'Viết đánh giá'}
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        {/* Recipe Title */}
        {recipeTitle && (
          <View style={styles.recipeTitleContainer}>
            <Text style={styles.recipeTitle}>{recipeTitle}</Text>
          </View>
        )}

        {/* General Error */}
        {errors.general && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={20} color="#B42318" />
            <Text style={styles.errorBannerText}>{errors.general}</Text>
          </View>
        )}

        {/* Star Rating */}
        <View style={styles.section}>
          <StarRatingSelector
            rating={rating}
            onRatingChange={setRating}
            errorMessage={errors.rating}
          />
        </View>

        {/* Comment */}
        <View style={styles.section}>
          <AuthTextField
            label="Bình luận (tùy chọn)"
            value={comment}
            onChangeText={(text) => {
              setComment(text);
              if (errors.comment) {
                setErrors({ ...errors, comment: undefined });
              }
            }}
            placeholder="Chia sẻ trải nghiệm nấu ăn của bạn..."
            multiline
            numberOfLines={6}
            textAlignVertical="top"
            maxLength={MAX_COMMENT_LENGTH}
            errorMessage={errors.comment}
            style={styles.commentInput}
          />
          <Text style={styles.charCount}>
            {remainingChars >= 0 ? remainingChars : 0}/{MAX_COMMENT_LENGTH}
          </Text>
        </View>

        {/* Tags */}
        <View style={styles.section}>
          <ReviewTagSelector selectedTags={tags} onTagsChange={setTags} />
        </View>

        {/* Image Upload */}
        <View style={styles.section}>
          <ImageUploadField
            label="Ảnh món ăn (tùy chọn)"
            value={imageUri}
            onChange={setImageUri}
          />
        </View>

        {/* Preview Section */}
        {rating > 0 && (
          <View style={styles.previewSection}>
            <Text style={styles.previewTitle}>Xem trước đánh giá</Text>
            <View style={styles.previewCard}>
              <View style={styles.previewHeader}>
                <View style={styles.previewAvatar}>
                  <Ionicons name="person" size={20} color="#6C7483" />
                </View>
                <View style={styles.previewInfo}>
                  <Text style={styles.previewAuthor}>{user.fullName}</Text>
                  <View style={styles.previewStars}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Ionicons
                        key={star}
                        name={star <= rating ? 'star' : 'star-outline'}
                        size={14}
                        color={star <= rating ? '#FFB800' : '#E0E0E0'}
                      />
                    ))}
                  </View>
                </View>
              </View>
              {comment.trim() && (
                <Text style={styles.previewComment} numberOfLines={3}>
                  {comment.trim()}
                </Text>
              )}
              {tags.length > 0 && (
                <View style={styles.previewTags}>
                  {tags.map((tag) => (
                    <View key={tag} style={styles.previewTag}>
                      <Text style={styles.previewTagText}>{tag}</Text>
                    </View>
                  ))}
                </View>
              )}
              {imageUri && (
                <View style={styles.previewImagePlaceholder}>
                  <Ionicons name="image" size={24} color="#6C7483" />
                  <Text style={styles.previewImageText}>Ảnh đã chọn</Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* Bottom Spacing */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Submit Button */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 16 }]}>
        <AuthButton
          title={existingReview ? 'Cập nhật đánh giá' : 'Gửi đánh giá'}
          onPress={handleSubmit}
          loading={isPending || uploadingImage}
          disabled={!rating || isPending || uploadingImage}
        />
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF6EF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2F4858',
  },
  placeholder: {
    width: 32,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  recipeTitleContainer: {
    backgroundColor: '#FFE4D6',
    borderRadius: 16,
    padding: 16,
    marginBottom: 8,
  },
  recipeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2F4858',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#F87171',
  },
  errorBannerText: {
    flex: 1,
    fontSize: 14,
    color: '#B42318',
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#FF7A18',
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.1,
    shadowRadius: 30,
    elevation: 8,
  },
  commentInput: {
    minHeight: 120,
    paddingTop: 14,
  },
  charCount: {
    fontSize: 12,
    color: '#6C7483',
    textAlign: 'right',
    marginTop: 4,
  },
  previewSection: {
    marginTop: 8,
  },
  previewTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2F4858',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 12,
  },
  previewCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FFE0C8',
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  previewAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF9F4',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  previewInfo: {
    flex: 1,
  },
  previewAuthor: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2F4858',
    marginBottom: 4,
  },
  previewStars: {
    flexDirection: 'row',
    gap: 2,
  },
  previewComment: {
    fontSize: 14,
    color: '#2F2D2F',
    lineHeight: 20,
    marginBottom: 8,
  },
  previewTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  previewTag: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#FFE4D6',
  },
  previewTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FF7A18',
  },
  previewImagePlaceholder: {
    marginTop: 12,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#FFF9F4',
    borderWidth: 1,
    borderColor: '#FFE0C8',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  previewImageText: {
    fontSize: 12,
    color: '#6C7483',
  },
  bottomBar: {
    backgroundColor: '#fff',
    paddingTop: 16,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  authRequiredContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 16,
  },
  authRequiredTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2F4858',
  },
  authRequiredText: {
    fontSize: 15,
    color: '#6C7483',
    textAlign: 'center',
    lineHeight: 22,
  },
});

