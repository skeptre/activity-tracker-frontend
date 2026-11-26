import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Feather } from '@expo/vector-icons';
import theme, { fonts } from '../../constants/theme';

interface ErrorMessageProps {
  message: string | null;
  style?: StyleProp<ViewStyle>;
}

/** Inline banner for server or validation errors. */
const ErrorMessage: React.FC<ErrorMessageProps> = ({ message, style }) => {
  if (!message) return null;
  return (
    <View style={[styles.container, style]} accessibilityRole="alert">
      <Feather name="alert-circle" size={16} color={theme.colors.error} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: theme.colors.errorBorder,
    backgroundColor: theme.colors.errorLight,
    borderRadius: theme.borderRadius.medium,
    padding: 14,
    marginBottom: 18,
  },
  text: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 13, color: theme.colors.error },
});

export default ErrorMessage;
