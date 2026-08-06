import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import type { PracticeItem } from '@/constants/mockData';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';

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
};

export function PracticeCard({ item, onPress }: PracticeCardProps) {
  const icon = ICONS[item.icon];

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={[styles.iconWrap, { backgroundColor: `${item.accent}22` }]}>
        <Icon ios={icon.ios} android={icon.android} size={22} color={item.accent} />
      </View>
      <View style={styles.content}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.description}>{item.description}</Text>
        <Text style={styles.meta}>{item.meta}</Text>
      </View>
      <Icon ios="chevron.right" android="chevron_right" size={18} color={Colors.muted} />
    </Pressable>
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
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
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
