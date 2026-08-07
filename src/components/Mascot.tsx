import { Image } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Colors, Radii, Shadows } from '@/constants/theme';

type MascotSize = 'sm' | 'md' | 'lg' | 'hero';

/** Approved mascot art only — do not add other asset files here. */
export type MascotVariant =
  | 'hero'
  | 'profile'
  | 'complete'
  | 'teach'
  | 'practice'
  | 'speak';

type MascotProps = {
  size?: MascotSize;
  variant?: MascotVariant;
  animated?: boolean;
  style?: StyleProp<ViewStyle>;
};

const SIZES: Record<MascotSize, number> = {
  sm: 40,
  md: 72,
  lg: 120,
  hero: 200,
};

const ASSETS: Record<MascotVariant, number> = {
  hero: require('../../assets/images/hero.png'),
  profile: require('../../assets/images/4.png'),
  complete: require('../../assets/images/5.png'),
  teach: require('../../assets/images/3.png'),
  practice: require('../../assets/images/7.png'),
  speak: require('../../assets/images/flamingo.png'),
};

/** Circular crop only for the close-up profile pose. */
const CIRCULAR: ReadonlySet<MascotVariant> = new Set(['profile']);

/** Brand mascot — use the variant that matches the screen context. */
export function Mascot({
  size = 'md',
  variant = 'hero',
  animated = true,
  style,
}: MascotProps) {
  const dim = SIZES[size];
  const isCircular = CIRCULAR.has(variant);
  const isHeroScale = size === 'hero' || size === 'lg';

  const floatY = useSharedValue(0);
  const scale = useSharedValue(animated ? 0.86 : 1);
  const opacity = useSharedValue(animated ? 0 : 1);
  const glow = useSharedValue(0.35);

  useEffect(() => {
    if (!animated) {
      scale.value = 1;
      opacity.value = 1;
      floatY.value = 0;
      return;
    }

    opacity.value = withTiming(1, { duration: 450 });
    scale.value = withSpring(1, { damping: 12, stiffness: 140 });

    floatY.value = withDelay(
      400,
      withRepeat(
        withSequence(
          withTiming(-8, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 1600, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      )
    );

    if (isHeroScale && !isCircular) {
      glow.value = withRepeat(
        withSequence(
          withTiming(0.55, { duration: 1800, easing: Easing.inOut(Easing.quad) }),
          withTiming(0.28, { duration: 1800, easing: Easing.inOut(Easing.quad) })
        ),
        -1,
        false
      );
    }
  }, [animated, floatY, glow, isCircular, isHeroScale, opacity, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }, { scale: scale.value }],
    opacity: opacity.value,
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glow.value,
  }));

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          width: isCircular ? dim : dim * 1.05,
          height: isCircular ? dim : dim * 0.95,
        },
        animatedStyle,
        style,
      ]}
      accessibilityRole="image"
      accessibilityLabel="GujGyani mascot">
      {!isCircular && isHeroScale ? (
        <Animated.View pointerEvents="none" style={[styles.glow, glowStyle]} />
      ) : null}
      <View
        style={[
          isCircular ? styles.faceFrame : styles.heroFrame,
          isCircular && { width: dim, height: dim, borderRadius: dim / 2 },
        ]}>
        <Image
          source={ASSETS[variant]}
          style={isCircular ? styles.faceImage : styles.heroImage}
          contentFit="contain"
          transition={200}
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    width: '78%',
    height: '55%',
    bottom: '6%',
    borderRadius: Radii.full,
    backgroundColor: Colors.accent,
    ...Shadows.soft,
  },
  faceFrame: {
    overflow: 'hidden',
    backgroundColor: Colors.bgSoft,
    borderWidth: 1.5,
    borderColor: Colors.borderStrong,
    padding: 2,
  },
  faceImage: {
    width: '100%',
    height: '100%',
  },
  heroFrame: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
});
