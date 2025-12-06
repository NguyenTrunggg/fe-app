import { authStorage } from '@/utils/auth-storage';
import { authEvents } from '@/utils/auth-events';
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import Constants from 'expo-constants';
import type { ApiResponse } from '@/types/api.types';
import type { RefreshTokenResponse } from '@/types/auth.types';

const fallbackBaseUrl = 'http://192.168.1.63:3100/api/v1';

const getApiBaseUrl = (): string => {
  const fromExpoExtra = (Constants.expoConfig?.extra as { apiBaseUrl?: string } | undefined)
    ?.apiBaseUrl;

  const fromEnv = process.env.EXPO_PUBLIC_API_URL;

  return fromExpoExtra || fromEnv || fallbackBaseUrl;
};

/**
 * Get base server URL (without /api/v1) for static files like images
 */
export const getServerBaseUrl = (): string => {
  const apiUrl = getApiBaseUrl();
  // Remove /api/v1 suffix if present
  return apiUrl.replace(/\/api\/v1\/?$/, '');
};

/**
 * Convert relative image URL to absolute URL
 * Handles both relative paths (/uploads/...) and already absolute URLs
 */
export const getImageUrl = (imageUrl: string | undefined | null): string | undefined => {
  if (!imageUrl) return undefined;
  
  // If already absolute URL, return as-is
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return imageUrl;
  }
  
  // Prepend server base URL for relative paths
  const baseUrl = getServerBaseUrl();
  const cleanPath = imageUrl.startsWith('/') ? imageUrl : `/${imageUrl}`;
  return `${baseUrl}${cleanPath}`;
};

export const apiClient = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 30000, // Tăng timeout cho upload file
  headers: {
    'Content-Type': 'application/json',
  },
  // Transform request để xử lý FormData đúng cách
  transformRequest: [
    (data, headers) => {
      // Nếu data là FormData, xóa Content-Type để axios tự động set với boundary
      if (data instanceof FormData) {
        delete headers['Content-Type'];
        return data;
      }
      // Với JSON, loại bỏ undefined values và stringify
      if (typeof data === 'object' && data !== null && !(data instanceof FormData)) {
        // Remove undefined values from object
        const cleanedData = Object.fromEntries(
          Object.entries(data).filter(([_, value]) => value !== undefined)
        );
        headers['Content-Type'] = 'application/json';
        return JSON.stringify(cleanedData);
      }
      return data;
    },
  ],
});

/**
 * Request Interceptor: Tự động thêm token vào headers
 */
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    // Lấy token từ storage
    const token = await authStorage.getToken();

    // Nếu có token, thêm vào Authorization header
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Content-Type đã được xử lý trong transformRequest

    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor: Xử lý lỗi authentication
 */
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Nếu lỗi 401 (Unauthorized)
    if (error.response?.status === 401) {
      // Nếu hiện tại không có access token trong storage => user đã ở trạng thái chưa đăng nhập
      // -> Không cố refresh, không phát logout (tránh redirect loop), chỉ trả lỗi về cho UI tự xử lý
      const hasToken = await authStorage.hasToken();
      if (!hasToken) {
        return Promise.reject(error);
      }

      // Nếu đã thử refresh 1 lần rồi thì không thử lại nữa, tiến hành logout
      if (originalRequest._retry) {
        await authStorage.clearAll();
        authEvents.emitLogout();
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      try {
        // Thử refresh token
        const refreshToken = await authStorage.getRefreshToken();
        if (!refreshToken) {
          // Không có refresh token => coi như hết phiên, logout
          await authStorage.clearAll();
          authEvents.emitLogout();
          return Promise.reject(error);
        }

        // Sử dụng một axios instance riêng để tránh interceptor lặp vô hạn
        const refreshClient = axios.create({
          baseURL: getApiBaseUrl(),
          headers: {
            'Content-Type': 'application/json',
          },
        });

        const refreshResponse = await refreshClient.post<ApiResponse<RefreshTokenResponse>>(
          '/auth/refresh-token',
          { refreshToken }
        );

        const newTokens = refreshResponse.data.data;

        // Lưu token mới
        await authStorage.saveToken(newTokens.token);
        if (newTokens.refreshToken) {
          await authStorage.saveRefreshToken(newTokens.refreshToken);
        }

        // Cập nhật header Authorization cho request gốc và retry
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${newTokens.token}`;

        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh thất bại => clear auth và logout
        await authStorage.clearAll();
        authEvents.emitLogout();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);


