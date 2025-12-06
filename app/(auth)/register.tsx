import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Link, router } from 'expo-router';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { Alert } from 'react-native';
import * as Haptics from 'expo-haptics';

import { useRegister } from '@/hooks/use-register';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { AuthTextField } from '@/components/auth/AuthTextField';
import { AuthPasswordField } from '@/components/auth/AuthPasswordField';
import { AuthButton } from '@/components/auth/AuthButton';
import { AuthBanner } from '@/components/auth/AuthBanner';

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
const PHONE_REGEX = /^[0-9]{10,11}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterScreen() {
  const registerMutation = useRegister();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    phone?: string;
    password?: string;
    confirmPassword?: string;
    acceptTerms?: string;
    general?: string;
  }>({});

  const validate = (): boolean => {
    const newErrors: typeof errors = {};

    if (!fullName || fullName.trim().length < 2) {
      newErrors.fullName = 'Họ tên phải có ít nhất 2 ký tự';
    }

    if (!email || !email.trim()) {
      newErrors.email = 'Vui lòng nhập email';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      newErrors.email = 'Email không hợp lệ';
    }

    if (phone && phone.trim() && !PHONE_REGEX.test(phone.trim())) {
      newErrors.phone = 'Số điện thoại phải có 10-11 chữ số';
    }

    if (!password) {
      newErrors.password = 'Vui lòng nhập mật khẩu';
    } else if (!PASSWORD_REGEX.test(password)) {
      newErrors.password =
        'Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường và số';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Vui lòng xác nhận mật khẩu';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Mật khẩu xác nhận không khớp';
    }

    if (!acceptTerms) {
      newErrors.acceptTerms = 'Bạn phải đồng ý với điều khoản dịch vụ';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (registerMutation.isPending) return;

    setErrors({});

    if (!validate()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    registerMutation.mutate(
      {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        password,
        confirmPassword,
        acceptTerms,
      },
      {
        onSuccess: (data) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

          Alert.alert(
            'Đăng ký thành công',
            data.requiresVerification
              ? 'Vui lòng kiểm tra email để xác thực tài khoản trước khi đăng nhập.'
              : 'Tài khoản của bạn đã sẵn sàng. Bạn có thể đăng nhập ngay.',
            [
              {
                text: 'Đăng nhập',
                onPress: () => {
                  router.replace('/(auth)/login');
                },
              },
            ]
          );
        },
        onError: (error: any) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);

          const errorData = error.response?.data;
          let errorMessage = 'Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.';
          const fieldErrors: typeof errors = {};

          // Backend có thể trả về 2 format:
          // Format 1: { success: false, message: "...", errors: [...] }
          // Format 2: { success: false, error: { message: "...", code: "..." } }
          if (errorData) {
            // Ưu tiên đọc từ error.error.message (Format 2 - từ errorHandler)
            if (errorData.error?.message) {
              errorMessage = errorData.error.message;
            } else if (errorData.message) {
              // Format 1 - từ errorResponse()
              errorMessage = errorData.message;
            }

            // Xử lý 409 Conflict - Email/Phone đã tồn tại
            if (error.response?.status === 409) {
              const conflictMessage = errorMessage.toLowerCase();
              if (conflictMessage.includes('email')) {
                fieldErrors.email = 'Email này đã được sử dụng. Vui lòng chọn email khác hoặc đăng nhập nếu đã có tài khoản.';
                errorMessage = ''; // Không hiển thị general error nếu đã map vào field
              } else if (conflictMessage.includes('phone')) {
                fieldErrors.phone = 'Số điện thoại này đã được sử dụng. Vui lòng chọn số điện thoại khác.';
                errorMessage = '';
              }
            }

            // Xử lý field errors từ errors array (Format 1)
            const apiFieldErrors = errorData.errors;
            if (Array.isArray(apiFieldErrors)) {
              for (const fieldError of apiFieldErrors) {
                if (fieldError.field && fieldError.message) {
                  if (fieldError.field === 'fullName') {
                    fieldErrors.fullName = fieldError.message;
                  } else if (fieldError.field === 'email') {
                    fieldErrors.email = fieldError.message;
                  } else if (fieldError.field === 'phone') {
                    fieldErrors.phone = fieldError.message;
                  } else if (fieldError.field === 'password') {
                    fieldErrors.password = fieldError.message;
                  } else if (fieldError.field === 'confirmPassword') {
                    fieldErrors.confirmPassword = fieldError.message;
                  } else if (fieldError.field === 'acceptTerms') {
                    fieldErrors.acceptTerms = fieldError.message;
                  }
                }
              }
            }

            // Xử lý validation errors từ error.error.details (Format 2 - ValidationError)
            if (errorData.error?.details && Array.isArray(errorData.error.details)) {
              for (const detail of errorData.error.details) {
                if (detail.field && detail.message) {
                  if (detail.field === 'fullName') {
                    fieldErrors.fullName = detail.message;
                  } else if (detail.field === 'email') {
                    fieldErrors.email = detail.message;
                  } else if (detail.field === 'phone') {
                    fieldErrors.phone = detail.message;
                  } else if (detail.field === 'password') {
                    fieldErrors.password = detail.message;
                  } else if (detail.field === 'confirmPassword') {
                    fieldErrors.confirmPassword = detail.message;
                  } else if (detail.field === 'acceptTerms') {
                    fieldErrors.acceptTerms = detail.message;
                  }
                }
              }
            }
          }

          // Set errors - chỉ hiển thị general nếu không có field errors
          setErrors({
            ...(errorMessage && Object.keys(fieldErrors).length === 0 ? { general: errorMessage } : {}),
            ...fieldErrors,
          });
        },
      }
    );
  };

  return (
    <AuthScreen
      title="Đăng ký"
      subtitle="Tạo tài khoản để bắt đầu lưu và quản lý công thức nấu ăn">
      {errors.general && <AuthBanner message={errors.general} variant="error" />}

      <AuthTextField
        label="Họ và tên"
        value={fullName}
        onChangeText={(text) => {
          setFullName(text);
          if (errors.fullName || errors.general) {
            setErrors((prev) => ({ ...prev, fullName: '', general: '' }));
          }
        }}
        placeholder="Nhập họ và tên"
        autoCapitalize="words"
        errorMessage={errors.fullName}
        editable={!registerMutation.isPending}
      />

      <AuthTextField
        label="Email"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          if (errors.email || errors.general) {
            setErrors((prev) => ({ ...prev, email: '', general: '' }));
          }
        }}
        placeholder="Nhập email"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        errorMessage={errors.email}
        editable={!registerMutation.isPending}
      />

      <AuthTextField
        label="Số điện thoại (tùy chọn)"
        value={phone}
        onChangeText={(text) => {
          setPhone(text);
          if (errors.phone || errors.general) {
            setErrors((prev) => ({ ...prev, phone: '', general: '' }));
          }
        }}
        placeholder="Nhập số điện thoại"
        keyboardType="phone-pad"
        errorMessage={errors.phone}
        editable={!registerMutation.isPending}
      />

      <AuthPasswordField
        label="Mật khẩu"
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          if (errors.password || errors.general) {
            setErrors((prev) => ({ ...prev, password: '', general: '' }));
          }
          // Clear confirm password error if password changes
          if (errors.confirmPassword) {
            setErrors((prev) => ({ ...prev, confirmPassword: '' }));
          }
        }}
        placeholder="Nhập mật khẩu"
        errorMessage={errors.password}
        editable={!registerMutation.isPending}
      />

      <AuthPasswordField
        label="Xác nhận mật khẩu"
        value={confirmPassword}
        onChangeText={(text) => {
          setConfirmPassword(text);
          if (errors.confirmPassword || errors.general) {
            setErrors((prev) => ({ ...prev, confirmPassword: '', general: '' }));
          }
        }}
        placeholder="Nhập lại mật khẩu"
        errorMessage={errors.confirmPassword}
        editable={!registerMutation.isPending}
      />

      <TouchableOpacity
        style={styles.checkboxRow}
        onPress={() => setAcceptTerms((prev) => !prev)}
        activeOpacity={0.8}
        disabled={registerMutation.isPending}>
        <View style={[styles.checkbox, acceptTerms && styles.checkboxChecked]}>
          {acceptTerms && <Text style={styles.checkboxIcon}>✓</Text>}
        </View>
        <Text style={styles.checkboxText}>
          Tôi đồng ý với{' '}
          <Text style={styles.linkTextInline}>điều khoản dịch vụ</Text>
        </Text>
      </TouchableOpacity>
      {errors.acceptTerms ? (
        <Text style={styles.errorText}>{errors.acceptTerms}</Text>
      ) : null}

      <AuthButton
        title="Đăng ký"
        onPress={handleSubmit}
        loading={registerMutation.isPending}
        disabled={registerMutation.isPending}
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Đã có tài khoản? </Text>
        <Link href="/(auth)/login" asChild>
          <TouchableOpacity activeOpacity={0.7}>
            <Text style={styles.linkText}>Đăng nhập</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 4,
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
    marginTop: 2,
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
    flex: 1,
    fontSize: 14,
    color: '#2F4858',
    fontWeight: '500',
    lineHeight: 20,
  },
  linkTextInline: {
    color: '#FF7A18',
    fontWeight: '700',
  },
  errorText: {
    color: '#B42318',
    fontSize: 13,
    marginTop: -12,
    marginBottom: 4,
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
