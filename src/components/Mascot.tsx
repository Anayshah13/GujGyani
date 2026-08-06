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
type MascotVariant = 'face' | 'hero';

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

const FACE = require('../../assets/images/mascot-face.png');
const HERO = require('../../assets/images/mascot-hero.png');

/** Brand lion mascot — circular face for chrome, standing hero for placement. */
export function Mascot({
  size = 'md',
  variant,
  animated = true,
  style,
}: MascotProps) {
  const dim = SIZES[size];
  const resolvedVariant: MascotVariant =
    variant ?? (size === 'hero' || size === 'lg' ? 'hero' : 'face');
  const isHero = resolvedVariant === 'hero';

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

    if (isHero) {
      glow.value = withRepeat(
        withSequence(
          withTiming(0.55, { duration: 1800, easing: Easing.inOut(Easing.quad) }),
          withTiming(0.28, { duration: 1800, easing: Easing.inOut(Easing.quad) })
        ),
        -1,
        false
      );
    }
  }, [animated, floatY, glow, isHero, opacity, scale]);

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
          width: isHero ? dim * 1.05 : dim,
          height: isHero ? dim * 0.95 : dim,
        },
        animatedStyle,
        style,
      ]}
      accessibilityRole="image"
      accessibilityLabel="GujGyani lion mascot">
      {isHero ? <Animated.View pointerEvents="none" style={[styles.glow, glowStyle]} /> : null}
      <View
        style={[
          isHero ? styles.heroFrame : styles.faceFrame,
          !isHero && { width: dim, height: dim, borderRadius: dim / 2 },
        ]}>
        <Image
          source={isHero ? HERO : FACE}
          style={isHero ? styles.heroImage : styles.faceImage}
          contentFit={isHero ? 'contain' : 'cover'}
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
    backgroundColor: Colors.accentSoft,
    borderWidth: 1.5,
    borderColor: Colors.borderStrong,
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
