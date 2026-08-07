/**
 * GujGyani brand system — "Kesar Tide"
 *
 * Coastal teal ink + kesar gold, inspired by Gujarat's coastline and
 * the Gujarati letter ગ (Ga) as the brand mark. Cool mist paper, not cream.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Brand = {
  name: 'GujGyani',
  mark: 'ગ',
  tagline: 'Learn Gujarati with clarity',
} as const;

export const Colors = {
  /** Cool mist paper — slight blue-green undertone */
  bg: '#EEF4F3',
  bg2: '#E2ECEA',
  bgSoft: '#F5F9F8',
  card: '#FFFFFF',
  cardMuted: '#E8F1EF',

  border: '#D2E0DD',
  borderStrong: '#B7CBC7',

  /** Coastal teal — primary brand */
  accent: '#0C4A52',
  accentDeep: '#08383E',
  accentSoft: '#D6EEEC',
  accentMid: '#14707A',

  /** Kesar gold — energy / CTAs / XP */
  kesar: '#E8A317',
  kesarDeep: '#C4840A',
  kesarSoft: '#FBF0D4',
  gold: '#E8A317',

  /** Warm coral for urgency (hearts, weak skills) */
  burnt: '#C45A3A',
  amber: '#D4890A',

  success: '#1F8A70',
  successSoft: '#DDF3EC',
  error: '#C53B3B',
  errorSoft: '#FCECEC',

  text: '#12262C',
  textSecondary: '#4A6368',
  muted: '#7A9196',
  locked: '#B8C8C5',

  white: '#FFFFFF',
  overlay: 'rgba(12, 74, 82, 0.05)',
  pathLine: '#BFD4D1',
  navTrack: '#E4EEEC',

  streak: '#E07A1F',
  gem: '#1A8F9C',
  heart: '#E24B4A',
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
    letterSpacing: -0.5,
    color: Colors.text,
  },
  title: {
    fontSize: 22,
    fontWeight: '800' as const,
    letterSpacing: -0.35,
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
    fontSize: 11,
    fontWeight: '700' as const,
    letterSpacing: 1.1,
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
  brand: {
    fontSize: 20,
    fontWeight: '800' as const,
    letterSpacing: -0.4,
    color: Colors.accent,
  },
};

export const Shadows = {
  soft: Platform.select({
    ios: {
      shadowColor: Colors.accentDeep,
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.16,
      shadowRadius: 20,
    },
    android: {
      elevation: 3,
    },
    default: {
      boxShadow: '0 10px 28px rgba(8, 56, 62, 0.14)',
    },
  }),
  card: Platform.select({
    ios: {
      shadowColor: Colors.accentDeep,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.07,
      shadowRadius: 14,
    },
    android: {
      elevation: 2,
    },
    default: {
      boxShadow: '0 4px 18px rgba(8, 56, 62, 0.07)',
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
      shadowOpacity: 0.4,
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
