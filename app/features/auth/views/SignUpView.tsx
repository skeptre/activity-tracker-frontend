import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useNavigation, CompositeNavigationProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { signUpService } from '../services/authService';
import { SignUpFormData, AuthError } from '../types/auth';
import { AuthStackParamList } from '../types/navigation';
import { MainStackParamList } from '../../home/types/navigation';
import { authViewModel } from '../viewModels/AuthViewModel';
import AuthLayout from '../components/AuthLayout';
import FormInput from '../../../components/form/FormInput';
import ErrorMessage from '../../../components/form/ErrorMessage';
import Button from '../../../components/Button';
import theme, { fonts } from '../../../constants/theme';

type SignUpScreenNavigationProp = CompositeNavigationProp<
  StackNavigationProp<AuthStackParamList, 'SignUp'>,
  StackNavigationProp<MainStackParamList>
>;

type FormErrors = Partial<Record<keyof SignUpFormData, string>>;

const SignUpView: React.FC = () => {
  const navigation = useNavigation<SignUpScreenNavigationProp>();
  const [formData, setFormData] = useState<SignUpFormData>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const validateForm = useCallback((): boolean => {
    const e: FormErrors = {};
    if (!formData.firstName.trim()) e.firstName = 'First name is required';
    if (!formData.lastName.trim()) e.lastName = 'Last name is required';
    if (!formData.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) e.email = 'Email is invalid';
    if (!formData.password) e.password = 'Password is required';
    else if (formData.password.length < 8) e.password = 'Password must be at least 8 characters';
    if (!formData.confirmPassword) e.confirmPassword = 'Please confirm your password';
    else if (formData.password !== formData.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  }, [formData]);

  const handleSignUp = useCallback(async () => {
    if (!validateForm()) return;
    setIsLoading(true);
    setServerError(null);
    try {
      const { confirmPassword, ...signUpData } = formData;
      const user = await signUpService(signUpData);
      authViewModel.setUser(user);
    } catch (error) {
      const authError = error as AuthError;
      if (authError.field && typeof authError.field === 'string') {
        setErrors((prev) => ({ ...prev, [authError.field as string]: authError.message }));
      } else {
        setServerError("We couldn't create your account right now. Try again, or explore the demo.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [formData, validateForm]);

  const handleChange = useCallback(
    (name: keyof SignUpFormData, value: string) => {
      setFormData((prev) => ({ ...prev, [name]: value }));
      if (errors[name]) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next[name];
          return next;
        });
      }
    },
    [errors]
  );

  return (
    <AuthLayout
      eyebrow="Create account"
      title={'Start your\nstreak.'}
      subtitle="Set a goal, walk it, and see how you stack up against friends."
    >
      <ErrorMessage message={serverError} />

      <View style={styles.row}>
        <FormInput
          isHalfWidth
          label="First name"
          placeholder="Sam"
          value={formData.firstName}
          onChangeText={(v) => handleChange('firstName', v)}
          error={errors.firstName}
          autoCapitalize="words"
        />
        <FormInput
          isHalfWidth
          label="Last name"
          placeholder="Taylor"
          value={formData.lastName}
          onChangeText={(v) => handleChange('lastName', v)}
          error={errors.lastName}
          autoCapitalize="words"
        />
      </View>
      <FormInput
        label="Email"
        icon="mail"
        placeholder="you@example.com"
        value={formData.email}
        onChangeText={(v) => handleChange('email', v)}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <FormInput
        label="Password"
        icon="lock"
        placeholder="At least 8 characters"
        value={formData.password}
        onChangeText={(v) => handleChange('password', v)}
        error={errors.password}
        isPassword
        autoCapitalize="none"
      />
      <FormInput
        label="Confirm password"
        icon="lock"
        placeholder="Type it again"
        value={formData.confirmPassword}
        onChangeText={(v) => handleChange('confirmPassword', v)}
        error={errors.confirmPassword}
        isPassword
        autoCapitalize="none"
      />

      <Button title="Create account" onPress={handleSignUp} loading={isLoading} fullWidth size="large" style={{ marginTop: 10 }} />

      <Pressable onPress={() => navigation.navigate('Login')} style={styles.footer} accessibilityRole="link">
        <Text style={styles.footerText}>
          Already have an account? <Text style={styles.footerLink}>Sign in</Text>
        </Text>
      </Pressable>
    </AuthLayout>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', width: '100%' },
  footer: { marginTop: 28, alignItems: 'center' },
  footerText: { fontFamily: fonts.body, color: theme.colors.textSecondary, fontSize: 15 },
  footerLink: { fontFamily: fonts.bodyBold, color: theme.colors.primary },
});

export default SignUpView;
