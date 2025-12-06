import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import type { ProfileResponse } from '@/types/profile.types';
import { Avatar } from './Avatar';

interface ProfileInfoCardProps {
  profile: ProfileResponse;
  onEditPress?: () => void;
  isLoading?: boolean;
}

export const ProfileInfoCard = ({ profile, onEditPress, isLoading }: ProfileInfoCardProps) => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Thông tin cá nhân</Text>
        {onEditPress && (
          <TouchableOpacity onPress={onEditPress} style={styles.editButton}>
            <Ionicons name="create-outline" size={20} color="#FF7A18" />
            <Text style={styles.editText}>Chỉnh sửa</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.avatarContainer}>
          {isLoading ? (
            <ActivityIndicator size="large" color="#FF7A18" />
          ) : (
            <Avatar avatarUrl={profile.avatar} fullName={profile.fullName} size={120} />
          )}
        </View>

        <View style={styles.infoSection}>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Họ và tên</Text>
            <Text style={styles.value}>{profile.fullName}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.valueRow}>
              <Text style={styles.value}>{profile.email}</Text>
              {profile.emailVerified && (
                <Ionicons name="checkmark-circle" size={16} color="#1F6C3B" style={styles.verifiedIcon} />
              )}
            </View>
          </View>

          {profile.phone && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Số điện thoại</Text>
              <View style={styles.valueRow}>
                <Text style={styles.value}>{profile.phone}</Text>
                {profile.phoneVerified && (
                  <Ionicons name="checkmark-circle" size={16} color="#1F6C3B" style={styles.verifiedIcon} />
                )}
              </View>
            </View>
          )}

          <View style={styles.infoRow}>
            <Text style={styles.label}>Ngày đăng ký</Text>
            <Text style={styles.value}>
              {new Date(profile.createdAt).toLocaleDateString('vi-VN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
          </View>

          {profile.lastLoginAt && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Lần đăng nhập cuối</Text>
              <Text style={styles.value}>
                {new Date(profile.lastLoginAt).toLocaleDateString('vi-VN', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </View>
          )}

          <View style={styles.infoRow}>
            <Text style={styles.label}>Trạng thái tài khoản</Text>
            <View style={styles.statusContainer}>
              <View style={[styles.statusDot, profile.status === 'ACTIVE' && styles.statusDotActive]} />
              <Text style={styles.value}>
                {profile.status === 'ACTIVE' ? 'Đã xác thực' : 'Chờ xác thực'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.statsSection}>
          <Text style={styles.statsTitle}>Thống kê hoạt động</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{profile.stats.totalRecipes}</Text>
              <Text style={styles.statLabel}>Công thức đã đăng</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{profile.stats.favoriteRecipes}</Text>
              <Text style={styles.statLabel}>Công thức yêu thích</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{profile.stats.totalComments}</Text>
              <Text style={styles.statLabel}>Bình luận</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    marginHorizontal: 16,
    marginTop: 16,
    shadowColor: '#FF7A18',
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.1,
    shadowRadius: 30,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#FFE0C8',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#2F4858',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  editText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FF7A18',
  },
  content: {
    gap: 20,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 8,
  },
  infoSection: {
    gap: 16,
  },
  infoRow: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2F4858',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  value: {
    fontSize: 16,
    color: '#2F2D2F',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  verifiedIcon: {
    marginLeft: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#6C7483',
  },
  statusDotActive: {
    backgroundColor: '#1F6C3B',
  },
  statsSection: {
    marginTop: 8,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#FFE0C8',
  },
  statsTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2F4858',
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2F4858',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: '#6C7483',
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#FFE0C8',
  },
});

