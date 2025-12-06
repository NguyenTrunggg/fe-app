import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { TouchableOpacity } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';

import { useLogin } from '@/hooks/use-login';
import { useAuth } from '@/contexts/AuthContext';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { AuthTextField } from '@/components/auth/AuthTextField';
import { AuthPasswordField } from '@/components/auth/AuthPasswordField';
import { AuthButton } from '@/components/auth/AuthButton';
import { AuthBanner } from '@/components/auth/AuthBanner';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9]{10,11}$/;

export default function LoginScreen() {
  const loginMutation = useLogin();
  const { login } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<{
    identifier?: string;
    password?: string;
    general?: string;
  }>({});

  const validate = (): boolean => {
    const newErrors: typeof errors = {};

    if (!identifier.trim()) {
      newErrors.identifier = 'Vui lòng nhập email hoặc số điện thoại';
    } else if (identifier.trim().length < 4) {
      newErrors.identifier = 'Email hoặc số điện thoại phải có ít nhất 4 ký tự';
    } else {
      const normalizedIdentifier = identifier.trim();
      const isEmail = EMAIL_REGEX.test(normalizedIdentifier);
      const isPhone = PHONE_REGEX.test(normalizedIdentifier.replace(/\s/g, ''));

      if (!isEmail && !isPhone) {
        newErrors.identifier = 'Vui lòng nhập email hoặc số điện thoại hợp lệ';
      }
    }

    if (!password) {
      newErrors.password = 'Vui lòng nhập mật khẩu';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (loginMutation.isPending) return;

    setErrors({});

    if (!validate()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    loginMutation.mutate(
      {
        identifier: identifier.trim(),
        password,
        rememberMe,
      },
      {
        onSuccess: async (data) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

          try {
            console.log('Login API success, received data:', {
              hasToken: !!data?.token,
              hasUser: !!data?.user,
              userId: data?.user?.id,
            });
            await login(data);
          } catch (error: any) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            console.error('Error in login handler:', error);
            const errorMessage =
              error?.message ||
              'Không thể lưu thông tin đăng nhập. Vui lòng thử lại.';
            setErrors({
              general: errorMessage,
            });
          }
        },
        onError: (error: any) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);

          // Kiểm tra error response từ backend
          const errorData = error.response?.data;
          const errorCode = errorData?.error?.code || errorData?.code;
          const errorMessage = errorData?.error?.message || errorData?.message;

          // Xử lý trường hợp account chưa verify email
          if (
            errorCode === 'UNAUTHORIZED' &&
            (errorMessage?.toLowerCase().includes('not verified') ||
              errorMessage?.toLowerCase().includes('chưa được xác thực') ||
              errorMessage?.toLowerCase().includes('account is not verified'))
          ) {
            setErrors({
              general:
                'Tài khoản chưa được xác thực. Vui lòng kiểm tra email để xác thực tài khoản trước khi đăng nhập.',
            });
          } else if (error.response?.status === 401) {
            // 401 nhưng không phải lỗi verify
            setErrors({
              general: 'Email/số điện thoại hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại.',
            });
          } else if (error.response?.status === 403) {
            setErrors({
              general: 'Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên để được hỗ trợ.',
            });
          } else if (errorMessage) {
            // Xử lý các message lỗi khác
            let finalErrorMessage = errorMessage;

            if (errorMessage.toLowerCase().includes('temporarily locked')) {
              finalErrorMessage =
                'Tài khoản đã bị tạm khóa do quá nhiều lần đăng nhập sai. Vui lòng thử lại sau 15 phút.';
            } else if (errorMessage.toLowerCase().includes('locked')) {
              finalErrorMessage = 'Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên để được hỗ trợ.';
            } else if (errorMessage.toLowerCase().includes('inactive')) {
              finalErrorMessage = 'Tài khoản đã bị vô hiệu hóa. Vui lòng liên hệ quản trị viên.';
            }

            setErrors({
              general: finalErrorMessage,
            });
          } else {
            setErrors({
              general: 'Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.',
            });
          }

          // Xử lý field errors nếu có
          const apiFieldErrors = error.response?.data?.errors;
          if (Array.isArray(apiFieldErrors)) {
            const fieldErrors: typeof errors = {};
            for (const fieldError of apiFieldErrors) {
              if (fieldError.field && fieldError.message) {
                if (fieldError.field === 'identifier') {
                  fieldErrors.identifier = fieldError.message;
                } else if (fieldError.field === 'password') {
                  fieldErrors.password = fieldError.message;
                }
              }
            }
            if (Object.keys(fieldErrors).length > 0) {
              setErrors((prev) => ({ ...prev, ...fieldErrors }));
            }
          }
        },
      }
    );
  };

  return (
    <AuthScreen
      title="Đăng nhập"
      subtitle="Chào mừng bạn quay trở lại">
      {errors.general && <AuthBanner message={errors.general} variant="error" />}

      <AuthTextField
        label="Email hoặc số điện thoại"
        value={identifier}
        onChangeText={(text) => {
          setIdentifier(text);
          if (errors.identifier || errors.general) {
            setErrors((prev) => ({ ...prev, identifier: '', general: '' }));
          }
        }}
        placeholder="Nhập email hoặc số điện thoại"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        errorMessage={errors.identifier}
        editable={!loginMutation.isPending}
        onSubmitEditing={handleSubmit}
      />

      <AuthPasswordField
        label="Mật khẩu"
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          if (errors.password || errors.general) {
            setErrors((prev) => ({ ...prev, password: '', general: '' }));
          }
        }}
        placeholder="Nhập mật khẩu"
        errorMessage={errors.password}
        editable={!loginMutation.isPending}
      />

      <View style={styles.optionsRow}>
        <TouchableOpacity
          style={styles.checkboxRow}
          onPress={() => setRememberMe((prev) => !prev)}
          activeOpacity={0.8}
          disabled={loginMutation.isPending}>
          <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
            {rememberMe && <Text style={styles.checkboxIcon}>✓</Text>}
          </View>
          <Text style={styles.checkboxText}>Ghi nhớ đăng nhập</Text>
        </TouchableOpacity>

        <Link href="/(auth)/forgot-password" asChild>
          <TouchableOpacity activeOpacity={0.7} disabled={loginMutation.isPending}>
            <Text style={styles.forgotPasswordText}>Quên mật khẩu?</Text>
          </TouchableOpacity>
        </Link>
      </View>

      <AuthButton
        title="Đăng nhập"
        onPress={handleSubmit}
        loading={loginMutation.isPending}
        disabled={loginMutation.isPending}
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Chưa có tài khoản? </Text>
        <Link href="/(auth)/register" asChild>
          <TouchableOpacity activeOpacity={0.7}>
            <Text style={styles.linkText}>Đăng ký ngay</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#FFE0C8',
    backgroundColor: '#FFF9F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#FF7A18',
    borderColor: '#FF7A18',
  },
  checkboxIcon: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  checkboxText: {
    fontSize: 14,
    color: '#2F4858',
    fontWeight: '500',
  },
  forgotPasswordText: {
    fontSize: 14,
    color: '#FF7A18',
    fontWeight: '600',
  },
  footer: {
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#FFE0C8',
  },
  footerText: {
    fontSize: 14,
    color: '#6C7483',
  },
  linkText: {
    fontSize: 14,
    color: '#FF7A18',
    fontWeight: '700',
  },
});
