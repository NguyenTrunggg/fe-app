import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';

import { getImageUrl } from '@/services/api';

interface AvatarProps {
  avatarUrl?: string | null;
  fullName: string;
  size?: number;
}

/**
 * Component Avatar với placeholder chữ cái đầu khi chưa có ảnh
 */
export const Avatar = ({ avatarUrl, fullName, size = 120 }: AvatarProps) => {
  const imageUrl = avatarUrl ? getImageUrl(avatarUrl) : null;
  const initials = getInitials(fullName);
  const backgroundColor = getColorFromName(fullName);

  if (imageUrl) {
    return (
      <Image
        source={{ uri: imageUrl }}
        style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}
        contentFit="cover"
      />
    );
  }

  return (
    <View style={[styles.placeholder, { width: size, height: size, borderRadius: size / 2, backgroundColor }]}>
      <Text style={[styles.initials, { fontSize: size * 0.4 }]}>{initials}</Text>
    </View>
  );
};

/**
 * Lấy chữ cái đầu tiên của tên (có thể lấy cả họ và tên)
 */
function getInitials(fullName: string): string {
  if (!fullName || !fullName.trim()) {
    return '?';
  }

  const words = fullName.trim().split(/\s+/);
  
  if (words.length === 1) {
    // Chỉ có một từ, lấy 2 ký tự đầu
    return words[0].substring(0, 2).toUpperCase();
  }
  
  // Có nhiều từ, lấy chữ cái đầu của từ đầu và từ cuối
  const firstInitial = words[0][0];
  const lastInitial = words[words.length - 1][0];
  return `${firstInitial}${lastInitial}`.toUpperCase();
}

/**
 * Tạo màu nền dựa trên tên (để avatar placeholder có màu khác nhau)
 */
function getColorFromName(name: string): string {
  const colors = [
    '#FF7A18', // Orange primary
    '#2F4858', // Dark primary
    '#1F6C3B', // Green
    '#8B5A0A', // Brown
    '#5F6C7B', // Dark secondary
    '#B42318', // Red
    '#FFD89C', // Orange accent
  ];

  if (!name) return colors[0];

  // Tạo hash từ tên để chọn màu nhất quán
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  const index = Math.abs(hash) % colors.length;
  return colors[index];
}

const styles = StyleSheet.create({
  avatar: {
    backgroundColor: '#FFF9F4',
  },
  placeholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: {
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 1,
  },
});

