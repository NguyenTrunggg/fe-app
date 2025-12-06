import { useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { ActivityIndicator, View, StyleSheet } from 'react-native';

import { useAuth } from '@/contexts/AuthContext';

/**
 * AuthGuard Component
 * Kiểm tra trạng thái đăng nhập và redirect phù hợp
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    // Đợi cho đến khi auth state được load xong
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inProtectedGroup = segments[0] === 'protected';
    const isCreateRecipeRoute = segments[0] === 'create-recipe';

    // Nếu đã đăng nhập và đang ở màn hình auth, redirect đến trang chủ
    if (isAuthenticated && inAuthGroup) {
      router.replace('/(tabs)/index');
      return;
    }

    // Nếu chưa đăng nhập và đang ở nhóm route cần bảo vệ, redirect đến login
    if (!isAuthenticated && inProtectedGroup) {
      router.replace('/(auth)/login');
      return;
    }

    // Nếu chưa đăng nhập và đang ở màn hình tạo công thức, redirect đến login
    if (!isAuthenticated && isCreateRecipeRoute) {
      router.replace('/(auth)/login');
      return;
    }
  }, [isAuthenticated, isLoading, segments, router]);

  // Hiển thị loading khi đang check auth state
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#111827" />
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f7',
  },
});

