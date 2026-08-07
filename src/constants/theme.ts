/**
 * GujGyani design system — warm cream / terracotta palette
 * matched to the product UI screenshots.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  bg: '#FFFBF0',
  bg2: '#F7EBD3',
  bgSoft: '#FEF9ED',
  card: '#FFFFFF',
  cardMuted: '#F7F0E4',
  border: '#EDE0D0',
  borderStrong: '#E5D5C0',
  accent: '#D87D4A',
  accentDeep: '#C86F35',
  accentSoft: '#F5E6D4',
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
  gem: '#3B82F6',
  heart: '#E11D48',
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
    fontSize: 28,
    fontWeight: '800' as const,
    letterSpacing: -0.4,
    color: Colors.text,
  },
  title: {
    fontSize: 22,
    fontWeight: '800' as const,
    letterSpacing: -0.3,
    color: Colors.text,
  },
  subtitle: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  body: {
    fontSize: 15,
    fontWeight: '500' as const,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  label: {
    fontSize: 12,
    fontWeight: '700' as const,
    letterSpacing: 0.8,
    textTransform: 'uppercase' as const,
    color: Colors.muted,
  },
  caption: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: Colors.muted,
  },
  gujarati: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  gujaratiLg: {
    fontSize: 40,
    fontWeight: '800' as const,
    color: Colors.accent,
  },
};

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
};

/** Approximate tab bar content height (safe-area added at runtime). */
export const BottomTabInset = 56;
export const MaxContentWidth = 720;
export const TouchTarget = 44;
