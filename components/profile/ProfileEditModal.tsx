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
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { AuthTextField } from '@/components/auth/AuthTextField';
import { AuthButton } from '@/components/auth/AuthButton';
import { AuthBanner } from '@/components/auth/AuthBanner';
import { useUpdateProfile, useImagePicker } from '@/hooks/use-profile';
import type { ProfileResponse } from '@/types/profile.types';
import { Avatar } from './Avatar';

interface ProfileEditModalProps {
  visible: boolean;
  profile: ProfileResponse | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export const ProfileEditModal = ({ visible, profile, onClose, onSuccess }: ProfileEditModalProps) => {
  const [fullName, setFullName] = useState('');
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [errors, setErrors] = useState<{ general?: string; fullName?: string }>({});

  const { pickImage, takePhoto } = useImagePicker();
  const updateProfile = useUpdateProfile();

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setAvatarUri(null);
      setRemoveAvatar(false);
      setErrors({});
    }
  }, [profile, visible]);

  const handlePickImage = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const uri = await pickImage();
      if (uri) {
        setAvatarUri(uri);
        setRemoveAvatar(false);
        setErrors({});
      }
    } catch (error: any) {
      setErrors({ general: error.message || 'Không thể chọn ảnh' });
    }
  };

  const handleTakePhoto = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const uri = await takePhoto();
      if (uri) {
        setAvatarUri(uri);
        setRemoveAvatar(false);
        setErrors({});
      }
    } catch (error: any) {
      setErrors({ general: error.message || 'Không thể chụp ảnh' });
    }
  };

  const handleRemoveAvatar = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('Xóa ảnh đại diện', 'Bạn có chắc muốn xóa ảnh đại diện?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: () => {
          setRemoveAvatar(true);
          setAvatarUri(null);
        },
      },
    ]);
  };

  const validate = (): boolean => {
    const newErrors: { general?: string; fullName?: string } = {};

    if (!fullName.trim()) {
      newErrors.fullName = 'Tên hiển thị không được để trống';
    } else if (fullName.trim().length < 2) {
      newErrors.fullName = 'Tên hiển thị phải có ít nhất 2 ký tự';
    } else if (/[@#$%&*]/.test(fullName)) {
      newErrors.fullName = 'Tên hiển thị không được chứa ký tự đặc biệt (@, #, $, %, &, *)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate() || !profile) return;

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      await updateProfile.mutateAsync({
        payload: {
          fullName: fullName.trim(),
          removeAvatar,
        },
        avatarUri,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSuccess?.();
      onClose();
    } catch (error: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      const errorMessage =
        error.response?.data?.message || error.message || 'Không thể cập nhật thông tin. Vui lòng thử lại.';
      setErrors({ general: errorMessage });
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Chỉnh sửa thông tin</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#2F4858" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {errors.general && <AuthBanner message={errors.general} variant="error" />}

            <View style={styles.avatarSection}>
              <Text style={styles.sectionLabel}>Ảnh đại diện</Text>
              <View style={styles.avatarContainer}>
                {avatarUri ? (
                  <Image source={{ uri: avatarUri }} style={styles.avatar} contentFit="cover" />
                ) : (
                  <Avatar
                    avatarUrl={removeAvatar ? null : profile?.avatar}
                    fullName={fullName || profile?.fullName || ''}
                    size={120}
                  />
                )}
                {(avatarUri || (profile?.avatar && !removeAvatar)) && (
                  <TouchableOpacity style={styles.removeAvatarButton} onPress={handleRemoveAvatar}>
                    <Ionicons name="trash-outline" size={18} color="#fff" />
                  </TouchableOpacity>
                )}
              </View>
              <View style={styles.avatarActions}>
                <TouchableOpacity style={styles.avatarActionButton} onPress={handlePickImage}>
                  <Ionicons name="image-outline" size={20} color="#FF7A18" />
                  <Text style={styles.avatarActionText}>Chọn ảnh</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.avatarActionButton} onPress={handleTakePhoto}>
                  <Ionicons name="camera-outline" size={20} color="#FF7A18" />
                  <Text style={styles.avatarActionText}>Chụp ảnh</Text>
                </TouchableOpacity>
              </View>
            </View>

            <AuthTextField
              label="Họ và tên"
              value={fullName}
              onChangeText={(text) => {
                setFullName(text);
                if (errors.fullName) {
                  setErrors((prev) => ({ ...prev, fullName: undefined }));
                }
              }}
              placeholder="Nhập họ và tên"
              errorMessage={errors.fullName}
              autoCapitalize="words"
            />

            <View style={styles.footer}>
              <AuthButton
                title="Lưu thay đổi"
                onPress={handleSubmit}
                loading={updateProfile.isPending}
                disabled={updateProfile.isPending}
              />
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={onClose}
                disabled={updateProfile.isPending}>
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
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 24,
    gap: 16,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2F4858',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    alignSelf: 'flex-start',
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#FFF9F4',
  },
  removeAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#F87171',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  avatarActions: {
    flexDirection: 'row',
    gap: 12,
  },
  avatarActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FFE0C8',
  },
  avatarActionText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FF7A18',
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

