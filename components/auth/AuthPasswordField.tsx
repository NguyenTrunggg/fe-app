import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { AuthTextField } from './AuthTextField';

interface AuthPasswordFieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  errorMessage?: string | null;
  editable?: boolean;
}

export const AuthPasswordField = ({
  label,
  value,
  onChangeText,
  placeholder,
  errorMessage,
  editable,
}: AuthPasswordFieldProps) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <AuthTextField
      label={label}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      secureTextEntry={!isVisible}
      autoCapitalize="none"
      autoCorrect={false}
      errorMessage={errorMessage}
      editable={editable}
      rightAdornment={
        <Pressable onPress={() => setIsVisible((prev) => !prev)} disabled={!editable}>
          <Text style={styles.toggle}>{isVisible ? 'Ẩn' : 'Hiện'}</Text>
        </Pressable>
      }
    />
  );
};

const styles = StyleSheet.create({
  toggle: {
    color: '#FF7A18',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
});


