import { Image } from 'expo-image';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Brand, Colors, Typography } from '@/constants/theme';

const MARK = require('../../assets/images/hero.png');

type BrandMarkSize = 'xs' | 'sm' | 'md' | 'lg';

type BrandMarkProps = {
  size?: BrandMarkSize;
  /** Show wordmark beside the mark */
  withWordmark?: boolean;
  style?: StyleProp<ViewStyle>;
};

const DIM: Record<BrandMarkSize, number> = {
  xs: 28,
  sm: 36,
  md: 52,
  lg: 72,
};

/** Lion mascot mark — primary GujGyani brand glyph. */
export function BrandMark({ size = 'sm', withWordmark = false, style }: BrandMarkProps) {
  const dim = DIM[size];

  return (
    <View style={[styles.row, style]} accessibilityRole="image" accessibilityLabel={Brand.name}>
      <View
        style={[
          styles.badge,
          {
            width: dim,
            height: dim,
            borderRadius: dim / 2,
          },
        ]}>
        <Image source={MARK} style={styles.image} contentFit="contain" transition={0} />
      </View>
      {withWordmark ? (
        <Text style={[styles.wordmark, size === 'xs' && styles.wordmarkXs]}>{Brand.name}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  badge: {
    backgroundColor: Colors.bgSoft,
    borderWidth: 1.5,
    borderColor: Colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    padding: 2,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  wordmark: {
    ...Typography.brand,
  },
  wordmarkXs: {
    fontSize: 16,
  },
});
