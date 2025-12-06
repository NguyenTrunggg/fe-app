import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'auth_refresh_token';
const USER_KEY = 'auth_user';

export interface StoredUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
  avatar?: string | null;
  status: string;
}

/**
 * Token Storage Utilities
 * Quản lý việc lưu trữ và truy xuất token an toàn
 * Fallback sang AsyncStorage nếu SecureStore không available
 */
export const authStorage = {
  /**
   * Lưu access token
   */
  async saveToken(token: string): Promise<void> {
    if (!token || token.trim().length === 0) {
      throw new Error('Token cannot be empty');
    }

    try {
      // Trên web, chỉ dùng AsyncStorage
      if (Platform.OS === 'web') {
        await AsyncStorage.setItem(TOKEN_KEY, token);
        console.log('[AuthStorage] Token saved to AsyncStorage (web)');
        return;
      }

      // Trên native, thử SecureStore trước
      try {
        const isAvailable = await SecureStore.isAvailableAsync();
        if (isAvailable) {
          await SecureStore.setItemAsync(TOKEN_KEY, token);
          console.log('[AuthStorage] Token saved to SecureStore');
          return;
        }
      } catch (secureError: any) {
        console.warn('[AuthStorage] SecureStore not available, using AsyncStorage:', secureError?.message);
      }

      // Fallback to AsyncStorage
      await AsyncStorage.setItem(TOKEN_KEY, token);
      console.log('[AuthStorage] Token saved to AsyncStorage');
    } catch (error: any) {
      console.error('[AuthStorage] Error saving token:', error);
      throw new Error(`Failed to save authentication token: ${error?.message || 'Unknown error'}`);
    }
  },

  /**
   * Lấy access token
   */
  async getToken(): Promise<string | null> {
    try {
      // Trên web, chỉ dùng AsyncStorage
      if (Platform.OS === 'web') {
        return await AsyncStorage.getItem(TOKEN_KEY);
      }

      // Trên native, thử SecureStore trước
      try {
        const isAvailable = await SecureStore.isAvailableAsync();
        if (isAvailable) {
          const token = await SecureStore.getItemAsync(TOKEN_KEY);
          if (token) return token;
        }
      } catch (secureError) {
        console.warn('[AuthStorage] SecureStore not available, trying AsyncStorage');
      }

      // Fallback to AsyncStorage
      return await AsyncStorage.getItem(TOKEN_KEY);
    } catch (error) {
      console.error('[AuthStorage] Error getting token:', error);
      return null;
    }
  },

  /**
   * Lưu refresh token
   */
  async saveRefreshToken(refreshToken: string): Promise<void> {
    if (!refreshToken || refreshToken.trim().length === 0) {
      throw new Error('Refresh token cannot be empty');
    }

    try {
      if (Platform.OS === 'web') {
        await AsyncStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
        return;
      }

      try {
        const isAvailable = await SecureStore.isAvailableAsync();
        if (isAvailable) {
          await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
          return;
        }
      } catch (secureError) {
        console.warn('[AuthStorage] SecureStore not available for refresh token');
      }

      await AsyncStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    } catch (error: any) {
      console.error('[AuthStorage] Error saving refresh token:', error);
      throw new Error(`Failed to save refresh token: ${error?.message || 'Unknown error'}`);
    }
  },

  /**
   * Lấy refresh token
   */
  async getRefreshToken(): Promise<string | null> {
    try {
      if (Platform.OS === 'web') {
        return await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
      }

      try {
        const isAvailable = await SecureStore.isAvailableAsync();
        if (isAvailable) {
          const token = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
          if (token) return token;
        }
      } catch (secureError) {
        // Continue to AsyncStorage
      }

      return await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('[AuthStorage] Error getting refresh token:', error);
      return null;
    }
  },

  /**
   * Lưu thông tin user
   */
  async saveUser(user: StoredUser): Promise<void> {
    try {
      const userString = JSON.stringify(user);

      if (Platform.OS === 'web') {
        await AsyncStorage.setItem(USER_KEY, userString);
        return;
      }

      try {
        const isAvailable = await SecureStore.isAvailableAsync();
        if (isAvailable) {
          await SecureStore.setItemAsync(USER_KEY, userString);
          return;
        }
      } catch (secureError) {
        console.warn('[AuthStorage] SecureStore not available for user');
      }

      await AsyncStorage.setItem(USER_KEY, userString);
    } catch (error: any) {
      console.error('[AuthStorage] Error saving user:', error);
      throw new Error(`Failed to save user information: ${error?.message || 'Unknown error'}`);
    }
  },

  /**
   * Lấy thông tin user
   */
  async getUser(): Promise<StoredUser | null> {
    try {
      let userString: string | null = null;

      if (Platform.OS === 'web') {
        userString = await AsyncStorage.getItem(USER_KEY);
      } else {
        try {
          const isAvailable = await SecureStore.isAvailableAsync();
          if (isAvailable) {
            userString = await SecureStore.getItemAsync(USER_KEY);
          }
        } catch (secureError) {
          // Continue to AsyncStorage
        }

        if (!userString) {
          userString = await AsyncStorage.getItem(USER_KEY);
        }
      }

      if (!userString) return null;
      return JSON.parse(userString) as StoredUser;
    } catch (error) {
      console.error('[AuthStorage] Error getting user:', error);
      return null;
    }
  },

  /**
   * Xóa tất cả thông tin authentication
   */
  async clearAll(): Promise<void> {
    try {
      // Clear cả 2 storage để đảm bảo
      await Promise.all([
        SecureStore.deleteItemAsync(TOKEN_KEY).catch(() => {}),
        SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY).catch(() => {}),
        SecureStore.deleteItemAsync(USER_KEY).catch(() => {}),
        AsyncStorage.removeItem(TOKEN_KEY).catch(() => {}),
        AsyncStorage.removeItem(REFRESH_TOKEN_KEY).catch(() => {}),
        AsyncStorage.removeItem(USER_KEY).catch(() => {}),
      ]);
    } catch (error) {
      console.error('[AuthStorage] Error clearing auth storage:', error);
    }
  },

  /**
   * Kiểm tra xem có token hay không
   */
  async hasToken(): Promise<boolean> {
    const token = await this.getToken();
    return token !== null;
  },
};
