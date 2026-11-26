import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

/**
 * 2026 design tokens: "night track" — near-black surfaces, neon activity rings.
 * Cyan = steps, lime = active minutes, violet = distance.
 */
export const fonts = {
  display: 'Unbounded_700Bold',
  displayMedium: 'Unbounded_500Medium',
  body: 'InstrumentSans_400Regular',
  bodyMedium: 'InstrumentSans_500Medium',
  bodySemibold: 'InstrumentSans_600SemiBold',
  bodyBold: 'InstrumentSans_700Bold',
};

export const theme = {
  colors: {
    // Accents
    primary: '#3BE8F0',
    primaryLight: '#9AF7FB',
    primaryDark: '#0FB5C2',
    lime: '#C8FF4D',
    violet: '#9B8CFF',
    coral: '#FF7A5C',
    gold: '#FFD15C',

    // Surfaces
    background: '#06080B',
    backgroundLight: '#0D1117',
    backgroundDark: '#030405',
    card: '#0D1117',
    cardRaised: '#141A22',

    // Text
    text: '#F2F5F7',
    textSecondary: '#A3ADB8',
    textLight: '#6B7682',
    onAccent: '#031012',

    // Status
    success: '#C8FF4D',
    error: '#FF6B6B',
    errorLight: 'rgba(255,107,107,0.10)',
    errorBorder: 'rgba(255,107,107,0.35)',
    warning: '#FFD15C',
    info: '#3BE8F0',

    // Lines
    border: 'rgba(255,255,255,0.07)',
    borderDark: 'rgba(255,255,255,0.14)',
    placeholder: '#5C6672',
    shadow: '#000000',
  },

  fonts,

  spacing: {
    tiny: 4,
    small: 8,
    medium: 16,
    large: 24,
    xlarge: 32,
    xxlarge: 48,
  },

  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },

  fontWeight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },

  borderRadius: {
    small: 10,
    medium: 16,
    large: 24,
    pill: 999,
  },

  shadow: {
    small: {},
    medium: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.35,
      shadowRadius: 16,
      elevation: 6,
    },
    large: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.45,
      shadowRadius: 24,
      elevation: 10,
    },
    button: {
      shadowColor: '#3BE8F0',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.45,
      shadowRadius: 18,
      elevation: 8,
    },
  },

  screenWidth: width,
  screenHeight: height,

  input: {
    height: 56,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderRadius: 16,
  },

  isSmallDevice: width < 375,
};

export type Theme = typeof theme;

export default theme;
