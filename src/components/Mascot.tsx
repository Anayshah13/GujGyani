import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Colors, Radii, Typography } from '@/constants/theme';

type MascotSize = 'sm' | 'md' | 'lg';

type MascotProps = {
  size?: MascotSize;
  label?: string;
  style?: StyleProp<ViewStyle>;
};

const SIZES: Record<MascotSize, number> = {
  sm: 40,
  md: 64,
  lg: 96,
};

/** Placeholder Asiatic lion mascot until brand assets are added. */
export function Mascot({ size = 'md', label = '🦁', style }: MascotProps) {
  const dim = SIZES[size];

  return (
    <View
      style={[
        styles.base,
        {
          width: dim,
          height: dim,
          borderRadius: dim / 2,
        },
        style,
      ]}
      accessibilityRole="image"
      accessibilityLabel="GujGyani lion mascot">
      <View style={[styles.inner, { borderRadius: dim / 2 }]}>
        <Text style={[styles.emoji, { fontSize: dim * 0.48 }]}>{label}</Text>
      </View>
      {size !== 'sm' ? <View style={styles.earLeft} /> : null}
      {size !== 'sm' ? <View style={styles.earRight} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: Colors.accentSoft,
    borderWidth: 2,
    borderColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  inner: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF3E0',
  },
  emoji: {
    ...Typography.title,
    lineHeight: undefined,
  },
  earLeft: {
    position: 'absolute',
    top: -4,
    left: 6,
    width: 14,
    height: 14,
    borderRadius: Radii.full,
    backgroundColor: Colors.gold,
    borderWidth: 2,
    borderColor: Colors.accentDeep,
  },
  earRight: {
    position: 'absolute',
    top: -4,
    right: 6,
    width: 14,
    height: 14,
    borderRadius: Radii.full,
    backgroundColor: Colors.gold,
    borderWidth: 2,
    borderColor: Colors.accentDeep,
  },
});
