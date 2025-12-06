import { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Link, router } from 'expo-router';
import * as Haptics from 'expo-haptics';

import { useForgotPassword } from '@/hooks/use-profile';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { AuthTextField } from '@/components/auth/AuthTextField';
import { AuthButton } from '@/components/auth/AuthButton';
import { AuthBanner } from '@/components/auth/AuthBanner';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9]{10,11}$/;

export default function ForgotPasswordScreen() {
  const forgotPassword = useForgotPassword();
  const [identifier, setIdentifier] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errors, setErrors] = useState<{
    identifier?: string;
    general?: string;
  }>({});

  const validate = (): boolean => {
    const newErrors: typeof errors = {};

    if (!identifier.trim()) {
      newErrors.identifier = 'Vui lòng nhập email hoặc số điện thoại';
    } else {
      const normalizedIdentifier = identifier.trim();
      const isEmail = EMAIL_REGEX.test(normalizedIdentifier);
      const isPhone = PHONE_REGEX.test(normalizedIdentifier.replace(/\s/g, ''));

      if (!isEmail && !isPhone) {
        newErrors.identifier = 'Vui lòng nhập email hoặc số điện thoại hợp lệ';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (forgotPassword.isPending) return;

    setErrors({});

    if (!validate()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    forgotPassword.mutate(
      {
        identifier: identifier.trim(),
      },
      {
        onSuccess: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setIsSubmitted(true);
        },
        onError: (error: any) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);

          const errorData = error.response?.data;
          const errorMessage = errorData?.error?.message || errorData?.message;

          if (error.response?.status === 404) {
            setErrors({
              identifier: 'Email/số điện thoại không tồn tại trong hệ thống',
            });
          } else if (error.response?.status === 403) {
            setErrors({
              general: 'Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên để được hỗ trợ.',
            });
          } else if (errorMessage?.toLowerCase().includes('too many')) {
            setErrors({
              general: 'Bạn đã yêu cầu đặt lại mật khẩu quá nhiều lần. Vui lòng thử lại sau 1 giờ.',
            });
          } else if (errorMessage) {
            setErrors({
              general: errorMessage,
            });
          } else {
            setErrors({
              general: 'Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.',
            });
          }
        },
      }
    );
  };

  if (isSubmitted) {
    return (
      <AuthScreen title="Yêu cầu đã được gửi" subtitle="Vui lòng kiểm tra email/SMS của bạn">
        <View style={styles.successContainer}>
          <AuthBanner
            message="Hướng dẫn đặt lại mật khẩu đã được gửi đến email/SMS của bạn. Vui lòng kiểm tra và làm theo hướng dẫn."
            variant="success"
          />

          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>Lưu ý:</Text>
            <Text style={styles.infoText}>
              • Link đặt lại mật khẩu có thời hạn 24 giờ{'\n'}
              • Nếu không nhận được email/SMS, vui lòng kiểm tra thư mục spam{'\n'}
              • Bạn có thể yêu cầu gửi lại sau 5 phút
            </Text>
          </View>

          <View style={styles.actions}>
            <AuthButton
              title="Gửi lại email/SMS"
              onPress={() => {
                setIsSubmitted(false);
                handleSubmit();
              }}
              variant="secondary"
            />

            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
              activeOpacity={0.7}>
              <Text style={styles.backButtonText}>Quay lại đăng nhập</Text>
            </TouchableOpacity>
          </View>
        </View>
      </AuthScreen>
    );
  }

  return (
    <AuthScreen title="Đặt lại mật khẩu" subtitle="Nhập email hoặc số điện thoại để nhận hướng dẫn">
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
        placeholder="Nhập email hoặc số điện thoại đã đăng ký"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        errorMessage={errors.identifier}
        editable={!forgotPassword.isPending}
        onSubmitEditing={handleSubmit}
      />

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          Chúng tôi sẽ gửi hướng dẫn đặt lại mật khẩu đến email hoặc số điện thoại của bạn.
        </Text>
      </View>

      <AuthButton
        title="Gửi yêu cầu đặt lại mật khẩu"
        onPress={handleSubmit}
        loading={forgotPassword.isPending}
        disabled={forgotPassword.isPending}
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Nhớ mật khẩu? </Text>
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
  successContainer: {
    gap: 20,
  },
  infoBox: {
    backgroundColor: '#FFF4DB',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FFE3BF',
    gap: 8,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#8B5A0A',
  },
  infoText: {
    fontSize: 14,
    color: '#8B5A0A',
    lineHeight: 20,
  },
  actions: {
    gap: 12,
  },
  backButton: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6C7483',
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

