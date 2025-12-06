export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
  phone?: string;
  acceptTerms: boolean;
}

export interface RegisterResponse {
  userId: string;
  email: string;
  status: string;
  requiresVerification: boolean;
}

export interface LoginRequest {
  identifier: string; // Email hoặc số điện thoại
  password: string;
  rememberMe?: boolean;
}

export interface LoginResponse {
  user: {
    id: string;
    email: string;
    fullName: string;
    role: string;
    avatar?: string | null;
    status: string;
  };
  token: string;
  refreshToken?: string;
  session?: {
    id: string;
    expiresAt: Date;
    rememberMe: boolean;
  };
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  token: string;
  refreshToken: string;
}



