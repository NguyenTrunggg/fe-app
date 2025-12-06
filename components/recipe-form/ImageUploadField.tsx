import { useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';

interface ImageUploadFieldProps {
  label: string;
  value?: string | null; // URI của ảnh đã chọn
  onChange: (uri: string | null) => void;
  errorMessage?: string | null;
  maxSizeMB?: number;
}

export const ImageUploadField = ({
  label,
  value,
  onChange,
  errorMessage,
  maxSizeMB = 5,
}: ImageUploadFieldProps) => {
  const [uploading, setUploading] = useState(false);

  const pickImage = async () => {
    try {
      // Request permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Quyền truy cập', 'Cần quyền truy cập ảnh để tải ảnh lên.');
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        
        // Check file size (convert bytes to MB)
        const fileSizeMB = asset.fileSize ? asset.fileSize / (1024 * 1024) : 0;
        if (fileSizeMB > maxSizeMB) {
          Alert.alert(
            'Kích thước ảnh quá lớn',
            `Ảnh phải có kích thước dưới ${maxSizeMB}MB. Vui lòng chọn ảnh khác hoặc nén ảnh.`
          );
          return;
        }

        onChange(asset.uri);
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể chọn ảnh. Vui lòng thử lại.');
      console.error('Image picker error:', error);
    }
  };

  const removeImage = () => {
    onChange(null);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      
      {value ? (
        <View style={styles.imageContainer}>
          <Image source={{ uri: value }} style={styles.image} />
          <Pressable style={styles.removeButton} onPress={removeImage}>
            <Ionicons name="close-circle" size={24} color="#B42318" />
          </Pressable>
        </View>
      ) : (
        <Pressable
          style={[styles.uploadButton, errorMessage ? styles.uploadButtonError : undefined]}
          onPress={pickImage}
          disabled={uploading}>
          <Ionicons name="image-outline" size={32} color={errorMessage ? '#F87171' : '#2F4858'} />
          <Text style={[styles.uploadText, errorMessage ? styles.uploadTextError : undefined]}>
            Nhấn để chọn ảnh
          </Text>
          <Text style={styles.uploadHint}>JPG/PNG, tối đa {maxSizeMB}MB</Text>
        </Pressable>
      )}

      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2F4858',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  uploadButton: {
    borderWidth: 1,
    borderColor: '#FFE0C8',
    borderRadius: 16,
    backgroundColor: '#FFF9F4',
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 120,
    shadowColor: '#FF9F68',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 2,
  },
  uploadButtonError: {
    borderColor: '#F87171',
    shadowColor: '#F87171',
  },
  uploadText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2F4858',
  },
  uploadTextError: {
    color: '#F87171',
  },
  uploadHint: {
    fontSize: 12,
    color: '#6C7483',
  },
  imageContainer: {
    position: 'relative',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#FFE0C8',
  },
  image: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  removeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#ffffff',
    borderRadius: 999,
  },
  error: {
    color: '#B42318',
    fontSize: 13,
  },
});


