import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { router } from 'expo-router';

import type { LoginResponse } from '@/types/auth.types';
import { authStorage, type StoredUser } from '@/utils/auth-storage';
import { authEvents } from '@/utils/auth-events';

interface AuthContextType {
  user: StoredUser | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (loginData: LoginResponse) => Promise<void>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  updateUser: (user: Partial<StoredUser>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
}

/**
 * Auth Provider
 * Quản lý trạng thái đăng nhập và điều hướng
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<StoredUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Khởi tạo: Load token và user từ storage khi app start
   */
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const [storedToken, storedUser] = await Promise.all([
          authStorage.getToken(),
          authStorage.getUser(),
        ]);

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(storedUser);
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        // Nếu có lỗi, clear storage để tránh state không đồng bộ
        await authStorage.clearAll();
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  /**
   * Đăng nhập: Lưu token và user, sau đó redirect
   */
  const login = useCallback(async (loginData: LoginResponse) => {
    try {
      console.log('[AuthContext] Starting login process...', {
        hasToken: !!loginData.token,
        hasRefreshToken: !!loginData.refreshToken,
        hasUser: !!loginData.user,
      });

      // Lưu token và refresh token
      console.log('[AuthContext] Saving token...');
      await authStorage.saveToken(loginData.token);
      console.log('[AuthContext] Token saved successfully');

      if (loginData.refreshToken) {
        console.log('[AuthContext] Saving refresh token...');
        await authStorage.saveRefreshToken(loginData.refreshToken);
        console.log('[AuthContext] Refresh token saved successfully');
      }

      // Lưu thông tin user
      const userData: StoredUser = {
        id: loginData.user.id,
        email: loginData.user.email,
        fullName: loginData.user.fullName,
        role: loginData.user.role,
        avatar: loginData.user.avatar,
        status: loginData.user.status,
      };
      console.log('[AuthContext] Saving user data...', { userId: userData.id, email: userData.email });
      await authStorage.saveUser(userData);
      console.log('[AuthContext] User data saved successfully');

      // Update state
      setToken(loginData.token);
      setUser(userData);

      console.log('[AuthContext] Login successful, redirecting to home');

      // Đợi state update xong trước khi redirect về trang chủ
      // Sử dụng setTimeout để đảm bảo React đã render lại state và AuthGuard đã xử lý
      setTimeout(() => {
        router.replace('/(tabs)');
      }, 50);
    } catch (error: any) {
      console.error('[AuthContext] Error during login:', error);
      console.error('[AuthContext] Error details:', {
        message: error?.message,
        stack: error?.stack,
        name: error?.name,
      });
      throw error;
    }
  }, []);

  /**
   * Đăng xuất: Clear storage và redirect
   */
  const logout = useCallback(async () => {
    try {
      // Gọi API logout (nếu cần)
      // await authService.logout();

      // Clear storage
      await authStorage.clearAll();

      // Clear state
      setToken(null);
      setUser(null);

      console.log('[AuthContext] Logout successful, redirecting to home');

      // Đợi state update xong trước khi redirect về trang chủ
      // Sử dụng setTimeout để đảm bảo React đã render lại state và AuthGuard đã xử lý
      setTimeout(() => {
        router.replace('/(tabs)');
      }, 50);
    } catch (error) {
      console.error('Error during logout:', error);
      // Vẫn clear local storage dù có lỗi
      await authStorage.clearAll();
      setToken(null);
      setUser(null);
      
      // Đợi state update xong trước khi redirect
      setTimeout(() => {
        router.replace('/(tabs)');
      }, 50);
    }
  }, []);

  /**
   * Refresh authentication: Load lại token và user từ storage
   */
  const refreshAuth = useCallback(async () => {
    try {
      const [storedToken, storedUser] = await Promise.all([
        authStorage.getToken(),
        authStorage.getUser(),
      ]);

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(storedUser);
      } else {
        // Nếu không có token, đăng xuất
        await logout();
      }
    } catch (error) {
      console.error('Error refreshing auth:', error);
      await logout();
    }
  }, [logout]);

  /**
   * Lắng nghe sự kiện logout toàn cục (ví dụ: khi token hết hạn 401 từ interceptor)
   * Đặt hook NÀY SAU khi khai báo logout để tránh lỗi TDZ: "Cannot access 'logout' before initialization"
   */
  useEffect(() => {
    const unsubscribe = authEvents.onLogout(() => {
      // Gọi logout nhưng không chờ, để tránh block listener chain
      logout().catch((error) => {
        console.error('[AuthContext] Error during global logout:', error);
      });
    });

    return () => {
      unsubscribe();
    };
  }, [logout]);

  /**
   * Cập nhật thông tin user
   */
  const updateUser = useCallback((updatedUser: Partial<StoredUser>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const newUser = { ...prev, ...updatedUser };
      // Lưu vào storage
      authStorage.saveUser(newUser).catch(console.error);
      return newUser;
    });
  }, []);

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    isAuthenticated: !!token && !!user,
    login,
    logout,
    refreshAuth,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook để sử dụng AuthContext
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

