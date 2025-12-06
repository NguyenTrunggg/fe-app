import { apiClient } from './api';
import type { ApiResponse } from '@/types/api.types';

/**
 * Upload Image Service
 * Handles image uploads for reviews, recipes, etc.
 */
export const uploadImage = async (imageUri: string): Promise<string> => {
  // Normalize URI
  let normalizedUri = imageUri;
  
  // Handle URI from ImagePicker
  if (!imageUri.startsWith('file://') && !imageUri.startsWith('content://') && !imageUri.startsWith('http')) {
    normalizedUri = imageUri.startsWith('/') ? `file://${imageUri}` : `file:///${imageUri}`;
  }

  // Get filename from URI
  const uriParts = normalizedUri.split('/');
  let filename = uriParts[uriParts.length - 1] || 'image.jpg';
  
  // Remove query params if any
  if (filename.includes('?')) {
    filename = filename.split('?')[0];
  }
  
  // Ensure filename has valid extension
  if (!filename.includes('.')) {
    filename = 'image.jpg';
  }
  
  // Determine MIME type from extension
  const extension = filename.split('.').pop()?.toLowerCase();
  let type = 'image/jpeg';
  if (extension === 'png') {
    type = 'image/png';
  } else if (extension === 'jpg' || extension === 'jpeg') {
    type = 'image/jpeg';
  } else if (extension === 'webp') {
    type = 'image/webp';
  }

  // Create FormData
  const formData = new FormData();
  const fileData = {
    uri: normalizedUri,
    name: filename,
    type: type,
  };

  formData.append('image', fileData as any);

  // Upload to backend
  // Note: Backend may not have a dedicated upload endpoint
  // For now, we'll try to use a generic upload endpoint
  // If it doesn't exist, the error will be handled by the caller
  try {
    const response = await apiClient.post<ApiResponse<{ url: string }>>('/storage/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.data.url;
  } catch (error: any) {
    // If upload endpoint doesn't exist, throw a more descriptive error
    if (error?.response?.status === 404) {
      throw new Error('Upload endpoint not available. Please contact support.');
    }
    throw error;
  }
};

