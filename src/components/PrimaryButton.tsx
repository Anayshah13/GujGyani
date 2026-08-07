import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { Icon } from '@/components/Icon';
import { Colors, Radii, Spacing, TouchTarget, Typography } from '@/constants/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type PrimaryButtonProps = PressableProps & {
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  showStar?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function PrimaryButton({
  label,
  variant = 'primary',
  showStar = false,
  style,
  disabled,
  onPressIn,
  onPressOut,
  ...rest
}: PrimaryButtonProps) {
  const press = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: press.value * 3 },
      { scale: 1 - press.value * 0.015 },
    ],
    // Hard 3D lip shrinks when pressed
    marginBottom: variant === 'primary' ? 4 - press.value * 3 : 0,
  }));

  return (
    <View style={[variant === 'primary' && styles.shadowLip, style]}>
      <AnimatedPressable
        accessibilityRole="button"
        disabled={disabled}
        onPressIn={(e) => {
          press.value = withSpring(1, { damping: 18, stiffness: 320 });
          onPressIn?.(e);
        }}
        onPressOut={(e) => {
          press.value = withSpring(0, { damping: 14, stiffness: 260 });
          onPressOut?.(e);
        }}
        style={[
          styles.base,
          variant === 'primary' && styles.primary,
          variant === 'secondary' && styles.secondary,
          variant === 'ghost' && styles.ghost,
          disabled && styles.disabled,
          animatedStyle,
        ]}
        {...rest}>
        <View style={styles.inner}>
          {showStar && variant === 'primary' ? (
            <Icon ios="sparkles" android="auto_awesome" size={18} color={Colors.white} />
          ) : null}
          <Text
            style={[
              styles.label,
              variant === 'secondary' && styles.secondaryLabel,
              variant === 'ghost' && styles.ghostLabel,
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}>
            {label}
          </Text>
        </View>
      </AnimatedPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  shadowLip: {
    borderRadius: Radii.xl,
    backgroundColor: Colors.accentDeep,
    paddingBottom: 4,
  },
  base: {
    minHeight: TouchTarget + 12,
    borderRadius: Radii.xl,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  primary: {
    backgroundColor: Colors.accent,
  },
  secondary: {
    backgroundColor: Colors.card,
    borderWidth: 2,
    borderColor: Colors.accent,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  disabled: {
    opacity: 0.45,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  label: {
    ...Typography.subtitle,
    color: Colors.white,
    fontSize: 15,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  secondaryLabel: {
    color: Colors.accent,
    textTransform: 'none',
    letterSpacing: 0,
  },
  ghostLabel: {
    color: Colors.accent,
    textTransform: 'none',
    letterSpacing: 0,
  },
});
