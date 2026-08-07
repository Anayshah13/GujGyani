import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Image } from 'expo-image';

import { Icon } from '@/components/Icon';
import {
  DAILY_GOAL_QUESTIONS,
  getDailyGoal,
  getGems,
  getStreak,
  subscribe,
} from '@/data/progressStore';
import { useLayout } from '@/hooks/useLayout';
import { Brand, Colors, Radii, Spacing, TouchTarget, Typography } from '@/constants/theme';

const PROFILE_PHOTO = require('../../assets/images/4.png');

type BrandBarProps = {
  showStats?: boolean;
};

export function BrandBar({ showStats = true }: BrandBarProps) {
  const router = useRouter();
  const { isCompact } = useLayout();
  const [, tick] = useState(0);

  useEffect(() => subscribe(() => tick((n) => n + 1)), []);

  const streak = getStreak();
  const gems = getGems();
  const daily = getDailyGoal();

  return (
    <View style={[styles.row, isCompact && styles.rowCompact]}>
      <View style={styles.brand} accessibilityRole="header" accessibilityLabel={Brand.name}>
        <Text style={[styles.brandName, isCompact && styles.brandNameCompact]} numberOfLines={1}>
          {Brand.name}
        </Text>
      </View>

      <View style={styles.right}>
        {showStats ? (
          <View style={styles.stats}>
            <StatChip
              icon="flame"
              value={streak}
              color={Colors.streak}
              compact={isCompact}
              accessibilityLabel={`${streak} day streak`}
              onPress={() =>
                Alert.alert(
                  'Daily streak',
                  streak > 0
                    ? `You're on a ${streak}-day streak. Answer any question today to keep it going.${
                        daily.done
                          ? ''
                          : `\n\nToday's goal: ${daily.count} / ${DAILY_GOAL_QUESTIONS} questions.`
                      }`
                    : `Practice today to start a streak.\n\nToday's goal: ${daily.count} / ${DAILY_GOAL_QUESTIONS} questions.`
                )
              }
            />
            <StatChip
              icon="gem"
              value={gems}
              color={Colors.gem}
              compact={isCompact}
              accessibilityLabel={`${gems} gems`}
              onPress={() =>
                Alert.alert(
                  'Gems',
                  gems > 0
                    ? `You have ${gems} gems. Complete lessons to earn more.`
                    : 'Complete lessons to earn gems.'
                )
              }
            />
          </View>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open profile"
          hitSlop={8}
          onPress={() => router.push('/profile')}
          style={({ pressed }) => [styles.avatarBtn, pressed && styles.pressed]}>
          <View style={[styles.avatar, isCompact && styles.avatarCompact]}>
            <Image
              source={PROFILE_PHOTO}
              style={styles.avatarImage}
              contentFit="cover"
              transition={0}
            />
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
  onPress,
  accessibilityLabel,
}: {
  icon: 'flame' | 'gem';
  value: number;
  color: string;
  compact?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  const symbol =
    icon === 'flame'
      ? { ios: 'flame.fill' as const, android: 'local_fire_department' as const }
      : { ios: 'diamond.fill' as const, android: 'hexagon' as const };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, compact && styles.chipCompact, pressed && styles.pressed]}>
      <Icon ios={symbol.ios} android={symbol.android} size={compact ? 14 : 16} color={color} />
      <Text style={[styles.chipValue, compact && styles.chipValueCompact]}>{value}</Text>
    </Pressable>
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
    minHeight: 52,
  },
  rowCompact: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  brand: {
    minWidth: 0,
    flexShrink: 1,
  },
  brandName: {
    ...Typography.brand,
  },
  brandNameCompact: {
    fontSize: 19,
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
    backgroundColor: Colors.bgSoft,
    borderWidth: 1.5,
    borderColor: Colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarCompact: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  pressed: {
    opacity: 0.85,
  },
});
