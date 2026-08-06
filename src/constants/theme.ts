/**
 * GujGyani mobile design system.
 * Brand colors aligned with the existing web app (tailwind.config.ts).
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  bg: '#FFF8F0',
  bg2: '#FFF3E0',
  card: '#FFFFFF',
  border: '#F5E6D0',
  accent: '#FF6B00',
  accentSoft: '#FFE5C9',
  gold: '#FFB300',
  burnt: '#E65100',
  amber: '#FF8F00',
  success: '#2E7D32',
  successSoft: '#E8F5E9',
  error: '#C62828',
  errorSoft: '#FFEBEE',
  text: '#1A0A00',
  textSecondary: '#5D3A1A',
  muted: '#8D6E63',
  locked: '#D7CCC8',
  white: '#FFFFFF',
  overlay: 'rgba(26, 10, 0, 0.04)',
  pathLine: '#FFCC80',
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
  full: 999,
} as const;

export const Typography = {
  hero: {
    fontSize: 28,
    fontWeight: '800' as const,
    letterSpacing: -0.5,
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
    letterSpacing: 0.6,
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
    fontSize: 36,
    fontWeight: '700' as const,
    color: Colors.text,
  },
};

export const Shadows = {
  soft: Platform.select({
    ios: {
      shadowColor: Colors.accent,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.14,
      shadowRadius: 16,
    },
    android: {
      elevation: 3,
    },
    default: {},
  }),
  card: Platform.select({
    ios: {
      shadowColor: '#1A0A00',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
    },
    android: {
      elevation: 2,
    },
    default: {},
  }),
};

export const BottomTabInset = Platform.select({ ios: 88, android: 72 }) ?? 72;
export const MaxContentWidth = 520;
export const TouchTarget = 44;
