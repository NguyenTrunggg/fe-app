import { forwardRef, ReactNode } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';

interface AuthTextFieldProps extends TextInputProps {
  label: string;
  errorMessage?: string | null;
  rightAdornment?: ReactNode;
}

export const AuthTextField = forwardRef<TextInput, AuthTextFieldProps>(
  ({ label, errorMessage, style, rightAdornment, ...rest }, ref) => (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrapper, errorMessage ? styles.inputWrapperError : undefined]}>
        <TextInput
          ref={ref}
          style={[styles.input, style]}
          placeholderTextColor="#B8C1CC"
          {...rest}
        />
        {rightAdornment ? <View style={styles.adornment}>{rightAdornment}</View> : null}
      </View>
      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
    </View>
  ),
);

AuthTextField.displayName = 'AuthTextField';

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
  input: {
    flex: 1,
    fontSize: 16,
    color: '#2F2D2F',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFE0C8',
    borderRadius: 16,
    backgroundColor: '#FFF9F4',
    shadowColor: '#FF9F68',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 2,
  },
  inputWrapperError: {
    borderColor: '#F87171',
    shadowColor: '#F87171',
  },
  adornment: {
    paddingHorizontal: 12,
    borderLeftWidth: 1,
    borderLeftColor: '#FFE0C8',
  },
  error: {
    color: '#B42318',
    fontSize: 13,
  },
});


