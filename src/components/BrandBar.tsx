import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Mascot } from '@/components/Mascot';
import { MOCK_USER } from '@/constants/mockData';
import { getGems, getHearts, getStreak, subscribe } from '@/data/progressStore';
import { useLayout } from '@/hooks/useLayout';
import { Colors, Radii, Spacing, TouchTarget, Typography } from '@/constants/theme';

type BrandBarProps = {
  showStats?: boolean;
};

export function BrandBar({ showStats = true }: BrandBarProps) {
  const router = useRouter();
  const { isCompact, isNarrow } = useLayout();
  const [, tick] = useState(0);

  useEffect(() => subscribe(() => tick((n) => n + 1)), []);

  const streak = getStreak();
  const gems = getGems();
  const hearts = getHearts();

  return (
    <View style={[styles.row, isCompact && styles.rowCompact]}>
      <View style={styles.brand}>
        <Mascot size="sm" variant="face" animated={false} />
        {!isNarrow ? (
          <Text style={[styles.brandName, isCompact && styles.brandNameCompact]} numberOfLines={1}>
            GujGyani
          </Text>
        ) : null}
      </View>

      <View style={styles.right}>
        {showStats ? (
          <View style={styles.stats}>
            <StatChip icon="flame" value={streak} color={Colors.streak} compact={isCompact} />
            {!isNarrow ? (
              <StatChip icon="gem" value={gems} color={Colors.gem} compact={isCompact} />
            ) : null}
            <StatChip icon="heart" value={hearts} color={Colors.heart} compact={isCompact} />
          </View>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open profile"
          hitSlop={8}
          onPress={() => router.push('/profile')}
          style={({ pressed }) => [styles.avatarBtn, pressed && styles.pressed]}>
          <View style={[styles.avatar, isCompact && styles.avatarCompact]}>
            <Text style={styles.avatarLetter}>{MOCK_USER.name.charAt(0)}</Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
}

function StatChip({
  icon,
  value,
  color,
  compact,
}: {
  icon: 'flame' | 'gem' | 'heart';
  value: number;
  color: string;
  compact?: boolean;
}) {
  const symbol =
    icon === 'flame'
      ? { ios: 'flame.fill' as const, android: 'local_fire_department' as const }
      : icon === 'gem'
        ? { ios: 'diamond.fill' as const, android: 'hexagon' as const }
        : { ios: 'heart.fill' as const, android: 'favorite' as const };

  return (
    <View style={[styles.chip, compact && styles.chipCompact]}>
      <Icon ios={symbol.ios} android={symbol.android} size={compact ? 14 : 16} color={color} />
      <Text style={[styles.chipValue, compact && styles.chipValueCompact]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    minHeight: 48,
  },
  rowCompact: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    minWidth: 0,
    flexShrink: 1,
  },
  brandName: {
    ...Typography.title,
    fontSize: 20,
    color: Colors.accentDeep,
  },
  brandNameCompact: {
    fontSize: 17,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    flexShrink: 0,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.full,
    paddingHorizontal: 10,
    paddingVertical: 6,
    minHeight: 34,
  },
  chipCompact: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    minHeight: 30,
  },
  chipValue: {
    ...Typography.subtitle,
    fontSize: 14,
    color: Colors.text,
    fontVariant: ['tabular-nums'],
  },
  chipValueCompact: {
    fontSize: 12,
  },
  avatarBtn: {
    minWidth: TouchTarget - 4,
    minHeight: TouchTarget - 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCompact: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  avatarLetter: {
    color: Colors.white,
    fontWeight: '800',
    fontSize: 16,
  },
  pressed: {
    opacity: 0.85,
  },
});
