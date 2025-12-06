import { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { AuthPasswordField } from '@/components/auth/AuthPasswordField';
import { AuthButton } from '@/components/auth/AuthButton';
import { AuthBanner } from '@/components/auth/AuthBanner';
import { useChangePassword } from '@/hooks/use-profile';

interface ChangePasswordModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const ChangePasswordModal = ({ visible, onClose, onSuccess }: ChangePasswordModalProps) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{
    general?: string;
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});

  const changePassword = useChangePassword();

  useEffect(() => {
    if (!visible) {
      // Reset form khi đóng modal
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setErrors({});
    }
  }, [visible]);

  const validate = (): boolean => {
    const newErrors: {
      general?: string;
      currentPassword?: string;
      newPassword?: string;
      confirmPassword?: string;
    } = {};

    if (!currentPassword) {
      newErrors.currentPassword = 'Vui lòng nhập mật khẩu hiện tại';
    }

    if (!newPassword) {
      newErrors.newPassword = 'Vui lòng nhập mật khẩu mới';
    } else if (newPassword.length < 8) {
      newErrors.newPassword = 'Mật khẩu phải có ít nhất 8 ký tự';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(newPassword)) {
      newErrors.newPassword = 'Mật khẩu phải bao gồm chữ hoa, chữ thường và số';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Vui lòng xác nhận mật khẩu mới';
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = 'Mật khẩu xác nhận không khớp';
    }

    if (currentPassword && newPassword && currentPassword === newPassword) {
      newErrors.newPassword = 'Mật khẩu mới phải khác với mật khẩu hiện tại';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      await changePassword.mutateAsync({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        'Đổi mật khẩu thành công',
        'Mật khẩu đã được thay đổi. Vui lòng đăng nhập lại với mật khẩu mới.',
        [
          {
            text: 'OK',
            onPress: () => {
              onSuccess?.();
              onClose();
            },
          },
        ]
      );
    } catch (error: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      const errorMessage = error.response?.data?.message || error.message || 'Không thể đổi mật khẩu. Vui lòng thử lại.';
      
      // Kiểm tra nếu là lỗi mật khẩu hiện tại không đúng
      if (errorMessage.toLowerCase().includes('mật khẩu hiện tại') || errorMessage.toLowerCase().includes('current password')) {
        setErrors({ currentPassword: errorMessage });
      } else {
        setErrors({ general: errorMessage });
      }
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Đổi mật khẩu</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#2F4858" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {errors.general && <AuthBanner message={errors.general} variant="error" />}

            <View style={styles.infoBox}>
              <Ionicons name="information-circle-outline" size={20} color="#2F4858" />
              <Text style={styles.infoText}>
                Mật khẩu mới phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường và số.
              </Text>
            </View>

            <AuthPasswordField
              label="Mật khẩu hiện tại"
              value={currentPassword}
              onChangeText={(text) => {
                setCurrentPassword(text);
                if (errors.currentPassword) {
                  setErrors((prev) => ({ ...prev, currentPassword: undefined }));
                }
              }}
              placeholder="Nhập mật khẩu hiện tại"
              errorMessage={errors.currentPassword}
            />

            <AuthPasswordField
              label="Mật khẩu mới"
              value={newPassword}
              onChangeText={(text) => {
                setNewPassword(text);
                if (errors.newPassword) {
                  setErrors((prev) => ({ ...prev, newPassword: undefined }));
                }
              }}
              placeholder="Nhập mật khẩu mới"
              errorMessage={errors.newPassword}
            />

            <AuthPasswordField
              label="Xác nhận mật khẩu mới"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                if (errors.confirmPassword) {
                  setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                }
              }}
              placeholder="Nhập lại mật khẩu mới"
              errorMessage={errors.confirmPassword}
            />

            <View style={styles.footer}>
              <AuthButton
                title="Đổi mật khẩu"
                onPress={handleSubmit}
                loading={changePassword.isPending}
                disabled={changePassword.isPending}
              />
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={onClose}
                disabled={changePassword.isPending}>
                <Text style={styles.cancelText}>Hủy</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#FFF6EF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#FFE0C8',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#2F4858',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 20,
    gap: 16,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#FFF4DB',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FFE3BF',
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#8B5A0A',
    lineHeight: 20,
  },
  footer: {
    marginTop: 24,
    gap: 12,
  },
  cancelButton: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6C7483',
  },
});

