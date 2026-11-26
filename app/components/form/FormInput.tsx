import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TextInputProps,
  ViewStyle,
  Pressable,
  StyleProp,
  TextStyle,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import theme, { fonts } from '../../constants/theme';

export interface FormInputProps extends TextInputProps {
  label?: string;
  error?: string;
  touched?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  isPassword?: boolean;
  onChangeText: (text: string) => void;
  isHalfWidth?: boolean;
  labelStyle?: StyleProp<TextStyle>;
  icon?: keyof typeof Feather.glyphMap;
}

/** Dark input with an optional leading icon; the border lights up on focus. */
const FormInput: React.FC<FormInputProps> = ({
  label,
  error,
  touched,
  containerStyle,
  isPassword,
  onChangeText,
  isHalfWidth,
  labelStyle,
  icon,
  onFocus,
  onBlur,
  ...props
}) => {
  const c = theme.colors;
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState(false);
  const hasError = !!error && (touched ?? true);

  return (
    <View style={[styles.container, isHalfWidth && styles.halfWidth, containerStyle]}>
      {label && <Text style={[styles.label, labelStyle]}>{label}</Text>}
      <View
        style={[
          styles.field,
          props.multiline && { height: 110, alignItems: 'flex-start' },
          focused && { borderColor: c.primary, backgroundColor: 'rgba(59,232,240,0.05)' },
          hasError && { borderColor: c.error },
        ]}
      >
        {icon && <Feather name={icon} size={18} color={focused ? c.primary : c.textLight} style={{ marginRight: 10 }} />}
        <TextInput
          placeholderTextColor={c.placeholder}
          secureTextEntry={isPassword && !showPassword}
          {...props}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          onChangeText={onChangeText}
          style={[styles.input, props.style]}
        />
        {isPassword && (
          <Pressable
            onPress={() => setShowPassword((p) => !p)}
            hitSlop={12}
            accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
          >
            <Feather name={showPassword ? 'eye-off' : 'eye'} size={18} color={c.textLight} />
          </Pressable>
        )}
      </View>
      {hasError && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 14, width: '100%' },
  halfWidth: { width: '48%' },
  label: {
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    letterSpacing: 0.6,
    color: theme.colors.textSecondary,
    marginBottom: 8,
  },
  field: {
    height: theme.input.height,
    borderRadius: theme.input.borderRadius,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.backgroundLight,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    height: '100%',
    fontFamily: fonts.bodyMedium,
    fontSize: 16,
    color: theme.colors.text,
    outlineStyle: 'none',
  } as any,
  errorText: { fontFamily: fonts.bodyMedium, fontSize: 12, color: theme.colors.error, marginTop: 6 },
});

export default FormInput;
