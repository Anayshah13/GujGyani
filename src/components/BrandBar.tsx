import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Mascot } from '@/components/Mascot';
import { HEADER_STATS, MOCK_USER } from '@/constants/mockData';
import { Colors, Radii, Spacing, TouchTarget, Typography } from '@/constants/theme';

type BrandBarProps = {
  showStats?: boolean;
};

export function BrandBar({ showStats = true }: BrandBarProps) {
  const router = useRouter();

  return (
    <View style={styles.row}>
      <View style={styles.brand}>
          <Mascot size="sm" variant="face" animated={false} />
        <Text style={styles.brandName}>GujGyani</Text>
      </View>

      <View style={styles.right}>
        {showStats ? (
          <View style={styles.stats}>
            <StatChip icon="flame" value={HEADER_STATS.streak} color={Colors.streak} />
            <StatChip icon="gem" value={HEADER_STATS.gems} color={Colors.gem} />
            <StatChip icon="heart" value={HEADER_STATS.hearts} color={Colors.heart} />
          </View>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open profile"
          hitSlop={8}
          onPress={() => router.push('/profile')}
          style={({ pressed }) => [styles.avatarBtn, pressed && styles.pressed]}>
          <View style={styles.avatar}>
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
}: {
  icon: 'flame' | 'gem' | 'heart';
  value: number;
  color: string;
}) {
  const symbol =
    icon === 'flame'
      ? { ios: 'flame.fill' as const, android: 'local_fire_department' as const }
      : icon === 'gem'
        ? { ios: 'diamond.fill' as const, android: 'hexagon' as const }
        : { ios: 'heart.fill' as const, android: 'favorite' as const };

  return (
    <View style={styles.chip}>
      <Icon ios={symbol.ios} android={symbol.android} size={16} color={color} />
      <Text style={styles.chipValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    minWidth: 0,
  },
  brandName: {
    ...Typography.title,
    fontSize: 20,
    color: Colors.accentDeep,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.full,
    paddingHorizontal: 10,
    paddingVertical: 6,
    minHeight: 34,
  },
  chipValue: {
    ...Typography.subtitle,
    fontSize: 14,
    color: Colors.text,
    fontVariant: ['tabular-nums'],
  },
  avatarBtn: {
    minWidth: TouchTarget,
    minHeight: TouchTarget,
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
  avatarLetter: {
    color: Colors.white,
    fontWeight: '800',
    fontSize: 16,
  },
  pressed: {
    opacity: 0.85,
  },
});
