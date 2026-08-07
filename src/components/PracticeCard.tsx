import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { Icon } from '@/components/Icon';
import type { PracticeItem } from '@/constants/mockData';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type PracticeCardProps = {
  item: PracticeItem;
  onPress?: () => void;
};

const ICONS = {
  weak: {
    ios: 'exclamationmark.circle.fill' as const,
    android: 'error' as const,
  },
  revision: {
    ios: 'arrow.clockwise.circle.fill' as const,
    android: 'autorenew' as const,
  },
  alphabet: {
    ios: 'character.book.closed.fill' as const,
    android: 'translate' as const,
  },
  government: {
    ios: 'building.columns.fill' as const,
    android: 'account_balance' as const,
  },
};

export function PracticeCard({ item, onPress }: PracticeCardProps) {
  const icon = ICONS[item.icon];
  const press = useSharedValue(0);

  const anim = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - press.value * 0.02 }, { translateY: press.value * -2 }],
  }));

  return (
    <AnimatedPressable
      accessibilityRole="button"
      onPress={onPress}
      onPressIn={() => {
        press.value = withSpring(1, { damping: 16, stiffness: 280 });
      }}
      onPressOut={() => {
        press.value = withSpring(0, { damping: 14, stiffness: 240 });
      }}
      style={[styles.card, anim]}>
      <View style={[styles.iconWrap, { backgroundColor: `${item.accent}22` }]}>
        <Icon ios={icon.ios} android={icon.android} size={22} color={item.accent} />
      </View>
      <View style={styles.content}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.description}>{item.description}</Text>
        <Text style={styles.meta}>{item.meta}</Text>
      </View>
      <Icon ios="chevron.right" android="chevron_right" size={18} color={Colors.muted} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: Radii.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    ...Shadows.card,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...Typography.subtitle,
    fontSize: 17,
  },
  description: {
    ...Typography.body,
    color: Colors.textSecondary,
  },
  meta: {
    ...Typography.caption,
    marginTop: 4,
    fontWeight: '700',
    color: Colors.text,
    letterSpacing: 0.4,
  },
});
