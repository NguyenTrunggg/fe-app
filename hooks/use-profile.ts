import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { router } from 'expo-router';

import { authService } from '@/services/auth.service';
import type {
  ProfileResponse,
  UpdateProfileRequest,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
} from '@/types/profile.types';
import { useAuth } from '@/contexts/AuthContext';
import * as ImagePicker from 'expo-image-picker';

interface ApiErrorBody {
  message: string;
  errors?: Array<{
    field: string;
    message: string;
  }>;
}

/**
 * Hook để lấy thông tin profile
 */
export const useProfile = () => {
  return useQuery<ProfileResponse, AxiosError<ApiErrorBody>>({
    queryKey: ['profile'],
    queryFn: () => authService.getProfile(),
    staleTime: 5 * 60 * 1000, // 5 phút
  });
};

/**
 * Hook để cập nhật profile
 */
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const { updateUser } = useAuth();

  return useMutation<
    ProfileResponse,
    AxiosError<ApiErrorBody>,
    { payload: UpdateProfileRequest; avatarUri?: string | null }
  >({
    mutationFn: ({ payload, avatarUri }) => authService.updateProfile(payload, avatarUri),
    onSuccess: (data) => {
      // Cập nhật query data trực tiếp để UI cập nhật ngay
      queryClient.setQueryData<ProfileResponse>(['profile'], data);
      // Cập nhật user trong AuthContext
      updateUser({
        fullName: data.fullName,
        avatar: data.avatar,
      });
    },
  });
};

/**
 * Hook để đổi mật khẩu
 */
export const useChangePassword = () => {
  const { logout } = useAuth();

  return useMutation<void, AxiosError<ApiErrorBody>, ChangePasswordRequest>({
    mutationFn: (payload) => authService.changePassword(payload),
    onSuccess: async () => {
      // Sau khi đổi mật khẩu thành công, đăng xuất và yêu cầu đăng nhập lại
      await logout();
      router.replace('/(auth)/login');
    },
  });
};

/**
 * Hook để đăng xuất
 */
export const useLogout = () => {
  const { logout } = useAuth();

  return useMutation<void, AxiosError<ApiErrorBody>>({
    mutationFn: () => authService.logout(),
    onSuccess: async () => {
      await logout();
    },
    onError: async () => {
      // Vẫn logout local dù API có lỗi
      await logout();
    },
  });
};

/**
 * Hook để yêu cầu đặt lại mật khẩu
 */
export const useForgotPassword = () => {
  return useMutation<void, AxiosError<ApiErrorBody>, ForgotPasswordRequest>({
    mutationFn: (payload) => authService.forgotPassword(payload),
  });
};

/**
 * Hook để đặt lại mật khẩu với token
 */
export const useResetPassword = () => {
  return useMutation<void, AxiosError<ApiErrorBody>, ResetPasswordRequest>({
    mutationFn: (payload) => authService.resetPassword(payload),
  });
};

/**
 * Hook để chọn ảnh từ thư viện hoặc camera
 */
export const useImagePicker = () => {
  const pickImage = async (): Promise<string | null> => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Permission to access media library is required!');
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        return result.assets[0].uri;
      }
      return null;
    } catch (error) {
      console.error('Error picking image:', error);
      throw error;
    }
  };

  const takePhoto = async (): Promise<string | null> => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Permission to access camera is required!');
      }

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        return result.assets[0].uri;
      }
      return null;
    } catch (error) {
      console.error('Error taking photo:', error);
      throw error;
    }
  };

  return { pickImage, takePhoto };
};

