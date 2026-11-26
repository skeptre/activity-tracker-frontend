import React from 'react';
import {
  View,
  Text,
  TextProps,
  StyleSheet,
  StyleProp,
  ViewStyle,
  ScrollView,
  ScrollViewProps,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import theme, { fonts } from '../../constants/theme';

const c = theme.colors;

/** Full-screen dark backdrop with a soft cyan aurora at the top. */
export const Screen: React.FC<{
  children: React.ReactNode;
  scroll?: boolean;
  scrollProps?: ScrollViewProps;
  contentStyle?: StyleProp<ViewStyle>;
  glow?: string;
}> = ({ children, scroll = true, scrollProps, contentStyle, glow = c.primary }) => (
  <View style={styles.root}>
    <LinearGradient
      pointerEvents="none"
      colors={[hexA(glow, 0.16), hexA(glow, 0.04), 'transparent']}
      locations={[0, 0.35, 0.7]}
      style={styles.aurora}
    />
    <SafeAreaView style={styles.safe} edges={['top']}>
      {scroll ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.content, contentStyle]}
          {...scrollProps}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, { flex: 1 }, contentStyle]}>{children}</View>
      )}
    </SafeAreaView>
  </View>
);

export const Card: React.FC<{
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  accent?: string;
}> = ({ children, style, accent }) => (
  <View style={[styles.card, accent && { borderColor: hexA(accent, 0.28) }, style]}>
    {accent && (
      <LinearGradient
        pointerEvents="none"
        colors={[hexA(accent, 0.12), 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
    )}
    {children}
  </View>
);

type TProps = TextProps & { color?: string; size?: number; children: React.ReactNode };

export const Display: React.FC<TProps> = ({ style, color = c.text, size = 28, ...p }) => (
  <Text {...p} style={[{ fontFamily: fonts.display, color, fontSize: size, letterSpacing: -0.5 }, style]} />
);

export const Label: React.FC<TProps> = ({ style, color = c.textLight, size = 11, ...p }) => (
  <Text
    {...p}
    style={[{ fontFamily: fonts.bodySemibold, color, fontSize: size, letterSpacing: 1.4, textTransform: 'uppercase' }, style]}
  />
);

export const Body: React.FC<TProps & { weight?: 'regular' | 'medium' | 'semibold' | 'bold' }> = ({
  style,
  color = c.textSecondary,
  size = 15,
  weight = 'regular',
  ...p
}) => {
  const family = {
    regular: fonts.body,
    medium: fonts.bodyMedium,
    semibold: fonts.bodySemibold,
    bold: fonts.bodyBold,
  }[weight];
  return <Text {...p} style={[{ fontFamily: family, color, fontSize: size, lineHeight: size * 1.4 }, style]} />;
};

export const SectionHeader: React.FC<{ title: string; right?: React.ReactNode }> = ({ title, right }) => (
  <View style={styles.sectionHeader}>
    <Label>{title}</Label>
    {right}
  </View>
);

export const Chip: React.FC<{ text: string; color?: string; style?: StyleProp<ViewStyle> }> = ({
  text,
  color = c.primary,
  style,
}) => (
  <View style={[styles.chip, { backgroundColor: hexA(color, 0.12), borderColor: hexA(color, 0.3) }, style]}>
    <Text style={{ fontFamily: fonts.bodySemibold, fontSize: 11, color, letterSpacing: 0.6 }}>{text}</Text>
  </View>
);

/** Add alpha to a #RRGGBB colour. */
export function hexA(hex: string, alpha: number): string {
  if (!hex.startsWith('#') || hex.length !== 7) return hex;
  const a = Math.round(Math.max(0, Math.min(1, alpha)) * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex}${a}`;
}

export const formatNumber = (n: number) => Math.round(n).toLocaleString('en-GB');

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: c.background },
  aurora: { position: 'absolute', top: 0, left: 0, right: 0, height: 520 },
  safe: { flex: 1 },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 140,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  card: {
    backgroundColor: c.card,
    borderRadius: theme.borderRadius.large,
    borderWidth: 1,
    borderColor: c.border,
    padding: 18,
    overflow: 'hidden',
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(12px)' } as any) : {}),
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 28,
    marginBottom: 12,
  },
  chip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
});
