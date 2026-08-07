/**
 * GujGyani brand system — warm saffron on skin paper, teal as accent.
 */

import '@/global.css';

import { Platform, type TextStyle } from 'react-native';

export const Brand = {
  name: 'GujGyani',
  mark: 'ગ',
  tagline: 'Learn Gujarati with clarity',
} as const;

/**
 * Loaded in root layout via expo-google-fonts.
 * Weight is baked into the family name — avoid also setting fontWeight.
 */
export const Fonts = {
  display: 'Sora_800ExtraBold',
  title: 'Sora_700Bold',
  subtitle: 'Sora_600SemiBold',
  body: 'Lexend_400Regular',
  bodyMedium: 'Lexend_500Medium',
  bodySemi: 'Lexend_600SemiBold',
} as const;

export const Colors = {
  /** Soft skin / warm paper */
  bg: '#FFF8F0',
  bg2: '#F7EBD3',
  bgSoft: '#FEF9ED',
  card: '#FFFFFF',
  cardMuted: '#F7F0E4',

  border: '#EDE0D0',
  borderStrong: '#E5D5C0',

  /** Warm orange — primary actions & emphasis */
  accent: '#D87D4A',
  accentDeep: '#C86F35',
  accentSoft: '#F5E6D4',
  accentMid: '#E08A55',

  /** Teal — brand mark, secondary, gems, accents */
  teal: '#0C4A52',
  tealDeep: '#08383E',
  tealSoft: '#D6EEEC',
  tealMid: '#14707A',

  /** Kesar / gold — XP & streaks */
  kesar: '#E8A04A',
  kesarDeep: '#D4890A',
  kesarSoft: '#FBF0D4',
  gold: '#E8A04A',

  burnt: '#C86F35',
  amber: '#D97706',

  success: '#2E7D32',
  successSoft: '#E8F5E9',
  error: '#C62828',
  errorSoft: '#FDECEA',

  text: '#4A2C2A',
  textSecondary: '#7D6E6A',
  muted: '#9A8B84',
  locked: '#D4C8BE',

  white: '#FFFFFF',
  overlay: 'rgba(74, 44, 42, 0.04)',
  pathLine: '#E8C9A8',
  navTrack: '#F5EFE6',

  streak: '#E85D04',
  gem: '#0C4A52',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
} as const;

export const Radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  pill: 40,
  full: 999,
} as const;

export const Typography = {
  hero: {
    fontFamily: Fonts.display,
    fontSize: 28,
    letterSpacing: -0.5,
    color: Colors.text,
  } satisfies TextStyle,
  title: {
    fontFamily: Fonts.title,
    fontSize: 22,
    letterSpacing: -0.35,
    color: Colors.text,
  } satisfies TextStyle,
  subtitle: {
    fontFamily: Fonts.subtitle,
    fontSize: 17,
    letterSpacing: -0.2,
    color: Colors.text,
  } satisfies TextStyle,
  body: {
    fontFamily: Fonts.body,
    fontSize: 15,
    color: Colors.textSecondary,
    lineHeight: 22,
  } satisfies TextStyle,
  label: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: Colors.muted,
  } satisfies TextStyle,
  caption: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: Colors.muted,
  } satisfies TextStyle,
  gujarati: {
    fontFamily: Fonts.title,
    fontSize: 28,
    color: Colors.text,
  } satisfies TextStyle,
  gujaratiLg: {
    fontFamily: Fonts.display,
    fontSize: 40,
    letterSpacing: -0.4,
    color: Colors.accent,
  } satisfies TextStyle,
  brand: {
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: -0.6,
    color: Colors.accentDeep,
  } satisfies TextStyle,
} as const;

export const Shadows = {
  soft: Platform.select({
    ios: {
      shadowColor: Colors.accentDeep,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.18,
      shadowRadius: 16,
    },
    android: {
      elevation: 3,
    },
    default: {
      boxShadow: '0 8px 24px rgba(200, 111, 53, 0.18)',
    },
  }),
  card: Platform.select({
    ios: {
      shadowColor: '#4A2C2A',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
    },
    android: {
      elevation: 2,
    },
    default: {
      boxShadow: '0 4px 16px rgba(74, 44, 42, 0.06)',
    },
  }),
  button: Platform.select({
    ios: {
      shadowColor: Colors.accentDeep,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.35,
      shadowRadius: 0,
    },
    android: {
      elevation: 4,
    },
    default: {
      boxShadow: `0 4px 0 ${Colors.accentDeep}`,
    },
  }),
  kesar: Platform.select({
    ios: {
      shadowColor: Colors.kesarDeep,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.35,
      shadowRadius: 0,
    },
    android: {
      elevation: 4,
    },
    default: {
      boxShadow: `0 4px 0 ${Colors.kesarDeep}`,
    },
  }),
};

/** Approximate tab bar content height (safe-area added at runtime). */
export const BottomTabInset = 56;
export const MaxContentWidth = 720;
export const TouchTarget = 44;
