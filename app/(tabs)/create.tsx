import { useEffect } from 'react';
import { router } from 'expo-router';

export default function CreateScreen() {
  useEffect(() => {
    // Redirect ngay lập tức đến màn hình tạo công thức
    router.replace('/create-recipe');
  }, []);

  // Không render gì, chỉ redirect
  return null;
}

