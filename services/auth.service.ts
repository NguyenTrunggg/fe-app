import { apiClient } from './api';
import type {
  RegisterRequest,
  RegisterResponse,
  LoginRequest,
  LoginResponse,
  RefreshTokenRequest,
  RefreshTokenResponse,
} from '@/types/auth.types';
import type {
  ProfileResponse,
  UpdateProfileRequest,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
} from '@/types/profile.types';
import type { ApiResponse } from '@/types/api.types';

export const authService = {
  async register(payload: RegisterRequest): Promise<RegisterResponse> {
    const response = await apiClient.post<ApiResponse<RegisterResponse>>('/auth/register', payload);
    return response.data.data;
  },

  async login(payload: LoginRequest): Promise<LoginResponse> {
    const response = await apiClient.post<ApiResponse<LoginResponse>>('/auth/login', payload);
    return response.data.data;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  async getProfile(): Promise<ProfileResponse> {
    const response = await apiClient.get<ApiResponse<ProfileResponse>>('/auth/profile');
    return response.data.data;
  },

  async updateProfile(
    payload: UpdateProfileRequest,
    avatarUri?: string | null
  ): Promise<ProfileResponse> {
    const formData = new FormData();

    if (payload.fullName) {
      formData.append('fullName', payload.fullName);
    }

    if (payload.removeAvatar) {
      formData.append('removeAvatar', 'true');
    }

    if (avatarUri && !payload.removeAvatar) {
      // Tạo file object từ URI cho React Native
      // URI từ ImagePicker có thể là file:// hoặc content://
      let normalizedUri = avatarUri;
      
      // Xử lý URI từ ImagePicker
      if (!avatarUri.startsWith('file://') && !avatarUri.startsWith('content://') && !avatarUri.startsWith('http')) {
        // Nếu không có prefix, thêm file://
        normalizedUri = avatarUri.startsWith('/') ? `file://${avatarUri}` : `file:///${avatarUri}`;
      }

      // Lấy filename từ URI
      const uriParts = normalizedUri.split('/');
      let filename = uriParts[uriParts.length - 1] || 'avatar.jpg';
      
      // Loại bỏ query params nếu có
      if (filename.includes('?')) {
        filename = filename.split('?')[0];
      }
      
      // Đảm bảo filename có extension hợp lệ
      if (!filename.includes('.')) {
        filename = 'avatar.jpg';
      }
      
      // Xác định MIME type từ extension
      const extension = filename.split('.').pop()?.toLowerCase();
      let type = 'image/jpeg';
      if (extension === 'png') {
        type = 'image/png';
      } else if (extension === 'jpg' || extension === 'jpeg') {
        type = 'image/jpeg';
      } else if (extension === 'webp') {
        type = 'image/webp';
      }

      // Trong React Native, FormData cần object với uri, name, type
      // Format: { uri: string, name: string, type: string }
      const fileData = {
        uri: normalizedUri,
        name: filename,
        type: type,
      };

      console.log('[AuthService] Uploading avatar:', {
        uri: normalizedUri.substring(0, 80),
        filename,
        type,
        hasUri: !!normalizedUri,
        hasName: !!filename,
        hasType: !!type,
      });

      formData.append('avatar', fileData as any);
    }

    console.log('[AuthService] FormData contents:', {
      hasFullName: !!payload.fullName,
      hasRemoveAvatar: !!payload.removeAvatar,
      hasAvatar: !!(avatarUri && !payload.removeAvatar),
      formDataKeys: formData._parts?.map((p: any) => p[0]) || [],
    });

    // Axios tự động set Content-Type với boundary cho FormData
    // KHÔNG set Content-Type thủ công vì axios sẽ tự động thêm boundary
    const response = await apiClient.patch<ApiResponse<ProfileResponse>>('/auth/profile', formData);
    
    console.log('[AuthService] Update profile response:', {
      success: response.data.success,
      hasAvatar: !!response.data.data?.avatar,
      avatar: response.data.data?.avatar,
    });
    
    return response.data.data;
  },

  async changePassword(payload: ChangePasswordRequest): Promise<void> {
    await apiClient.post('/auth/change-password', payload);
  },

  async forgotPassword(payload: ForgotPasswordRequest): Promise<void> {
    await apiClient.post('/auth/forgot-password', payload);
  },

  async resetPassword(payload: ResetPasswordRequest): Promise<void> {
    await apiClient.post('/auth/reset-password', payload);
  },

  /**
   * Refresh access token bằng refresh token
   * Dùng cho axios interceptor khi gặp 401
   */
  async refreshToken(payload: RefreshTokenRequest): Promise<RefreshTokenResponse> {
    const response = await apiClient.post<ApiResponse<RefreshTokenResponse>>(
      '/auth/refresh-token',
      payload
    );
    return response.data.data;
  },
};


