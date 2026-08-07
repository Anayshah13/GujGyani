import { useWindowDimensions } from 'react-native';

import { Spacing } from '@/constants/theme';

/** Shared breakpoints for phone-first layout. */
export function useLayout() {
  const { width, height } = useWindowDimensions();
  const isCompact = width < 390;
  const isNarrow = width < 360;
  const isShort = height < 720;

  return {
    width,
    height,
    isCompact,
    isNarrow,
    isShort,
    contentPad: isCompact ? Spacing.md : Spacing.lg,
    screenPad: isCompact ? Spacing.lg : Spacing.xl,
  };
}
