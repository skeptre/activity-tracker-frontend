import React from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import ActivityRings from '../../../components/ui/ActivityRings';
import { Display, Body, Label } from '../../../components/ui/primitives';
import theme from '../../../constants/theme';

const c = theme.colors;

/** Shared shell for sign-in and sign-up: aurora, ring logo, big headline. */
const AuthLayout: React.FC<{
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}> = ({ eyebrow, title, subtitle, children }) => (
  <View style={styles.root}>
    <LinearGradient
      pointerEvents="none"
      colors={['rgba(59,232,240,0.22)', 'rgba(155,140,255,0.08)', 'transparent']}
      locations={[0, 0.4, 0.75]}
      style={styles.aurora}
    />
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.inner}>
            <View style={styles.brand}>
              <ActivityRings
                size={56}
                stroke={6}
                gap={2}
                rings={[
                  { progress: 0.82, from: c.primary, to: c.primaryLight },
                  { progress: 0.64, from: c.lime, to: '#E6FF9E' },
                  { progress: 0.45, from: c.violet, to: '#C9C1FF' },
                ]}
              />
              <Label color={c.textSecondary} style={{ marginLeft: 12 }}>
                Activity Tracker
              </Label>
            </View>

            <Label color={c.primary} style={{ marginTop: 36 }}>
              {eyebrow}
            </Label>
            <Display size={36} style={styles.title}>
              {title}
            </Display>
            <Body size={16} style={{ marginBottom: 28 }}>
              {subtitle}
            </Body>
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  </View>
);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: c.background },
  aurora: { position: 'absolute', top: 0, left: 0, right: 0, height: 560 },
  scroll: { flexGrow: 1 },
  inner: { flex: 1, width: '100%', maxWidth: 460, alignSelf: 'center', paddingHorizontal: 24, paddingTop: 20, paddingBottom: 40 },
  brand: { flexDirection: 'row', alignItems: 'center' },
  title: { lineHeight: 44, marginTop: 10, marginBottom: 12 },
});

export default AuthLayout;
