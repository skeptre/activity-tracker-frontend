import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useNavigation, CompositeNavigationProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Feather } from '@expo/vector-icons';
import { AuthStackParamList } from '../types/navigation';
import { MainStackParamList } from '../../home/types/navigation';
import { signInService } from '../services/authService';
import Button from '../../../components/Button';
import ControlledInput from '../../../components/form/ControlledInput';
import ErrorMessage from '../../../components/form/ErrorMessage';
import useFormWithValidation from '../../../hooks/useFormWithValidation';
import { authViewModel } from '../viewModels/AuthViewModel';
import AuthLayout from '../components/AuthLayout';
import theme, { fonts } from '../../../constants/theme';

type LoginScreenNavigationProp = CompositeNavigationProp<
  StackNavigationProp<AuthStackParamList, 'Login'>,
  StackNavigationProp<MainStackParamList>
>;

interface LoginFormData {
  email: string;
  password: string;
}

const LoginView: React.FC = () => {
  const navigation = useNavigation<LoginScreenNavigationProp>();
  const [serverError, setServerError] = useState<string | null>(null);
  const [demoLoading, setDemoLoading] = useState(false);

  const { control, submitForm, isSubmitting } = useFormWithValidation<LoginFormData>({
    defaultValues: { email: '', password: '' },
    onValid: async (data) => {
      setServerError(null);
      try {
        const userProfile = await signInService(data.email, data.password);
        authViewModel.setUser(userProfile);
      } catch {
        setServerError("We couldn't sign you in. Check your details, or explore the demo below.");
      }
    },
  });

  const startDemo = useCallback(async () => {
    setDemoLoading(true);
    await authViewModel.loginDemo();
  }, []);

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title={'Every step\ncounts.'}
      subtitle="Track your steps, close your rings and climb the leaderboard with friends."
    >
      <ErrorMessage message={serverError} />

      <ControlledInput<LoginFormData>
        name="email"
        control={control}
        label="Email"
        icon="mail"
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        rules={{
          required: 'Email is required',
          pattern: { value: /\S+@\S+\.\S+/, message: 'Please enter a valid email' },
        }}
      />
      <ControlledInput<LoginFormData>
        name="password"
        control={control}
        label="Password"
        icon="lock"
        placeholder="Your password"
        isPassword
        autoCapitalize="none"
        rules={{ required: 'Password is required' }}
      />

      <Button title="Sign in" onPress={submitForm} loading={isSubmitting} fullWidth size="large" style={{ marginTop: 10 }} />

      <View style={styles.divider}>
        <View style={styles.line} />
        <Text style={styles.or}>or</Text>
        <View style={styles.line} />
      </View>

      <Button
        title="Explore the demo"
        type="secondary"
        size="large"
        fullWidth
        loading={demoLoading}
        onPress={startDemo}
        icon={<Feather name="play-circle" size={18} color={theme.colors.primary} />}
      />

      <Pressable onPress={() => navigation.navigate('SignUp')} style={styles.footer} accessibilityRole="link">
        <Text style={styles.footerText}>
          New here? <Text style={styles.footerLink}>Create an account</Text>
        </Text>
      </Pressable>
    </AuthLayout>
  );
};

const styles = StyleSheet.create({
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 22, gap: 12 },
  line: { flex: 1, height: 1, backgroundColor: theme.colors.border },
  or: { fontFamily: fonts.bodyMedium, color: theme.colors.textLight, fontSize: 13 },
  footer: { marginTop: 28, alignItems: 'center' },
  footerText: { fontFamily: fonts.body, color: theme.colors.textSecondary, fontSize: 15 },
  footerLink: { fontFamily: fonts.bodyBold, color: theme.colors.primary },
});

export default LoginView;
