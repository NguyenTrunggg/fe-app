/**
 * Profile Types
 * Đồng bộ với Backend DTO
 */

export interface ProfileResponse {
  id: string;
  email: string;
  fullName: string;
  avatar?: string | null;
  phone?: string | null;
  status: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  lastLoginAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  stats: {
    totalRecipes: number;
    favoriteRecipes: number;
    totalComments: number;
  };
}

export interface UpdateProfileRequest {
  fullName?: string;
  removeAvatar?: boolean;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ForgotPasswordRequest {
  identifier: string; // Email hoặc số điện thoại
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

