import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Icon } from '@/components/Icon';
import type { LevelStatus } from '@/data/progressStore';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Path only zigzags left ↔ right — never centered. */
export type PathAlign = 'left' | 'right';

type LevelDisplay = {
  level: number;
  title: string;
  gujarati: string;
  status: LevelStatus;
};

type LevelNodeProps = {
  level: LevelDisplay;
  isLast?: boolean;
  align?: PathAlign;
  variant?: 'lesson' | 'checkpoint';
  badgeLabel?: string;
  onPress?: () => void;
};

const STONE = 64;
const STONE_CP = 72;
const ROW_MIN = 72;

export function LessonNode({
  level,
  isLast,
  align = 'left',
  variant = 'lesson',
  badgeLabel,
  onPress,
}: LevelNodeProps) {
  const isCurrent = level.status === 'current';
  const isLocked = level.status === 'locked';
  const isCompleted = level.status === 'completed';
  const isCheckpoint = variant === 'checkpoint';
  const isLeft = align === 'left';

  const press = useSharedValue(0);
  const pulse = useSharedValue(1);
  const ring = useSharedValue(0.55);
  const enter = useSharedValue(0);

  useEffect(() => {
    enter.value = withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) });
    if (isCurrent) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.06, { duration: 980, easing: Easing.inOut(Easing.quad) }),
          withTiming(1, { duration: 980, easing: Easing.inOut(Easing.quad) })
        ),
        -1,
        false
      );
      ring.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.quad) }),
          withTiming(0.45, { duration: 1100, easing: Easing.inOut(Easing.quad) })
        ),
        -1,
        false
      );
    } else {
      pulse.value = 1;
      ring.value = 0.55;
    }
  }, [enter, isCurrent, pulse, ring]);

  const wrapStyle = useAnimatedStyle(() => ({
    opacity: enter.value,
    transform: [
      { translateY: (1 - enter.value) * 14 },
      { scale: (1 - press.value * 0.05) * pulse.value },
    ],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    opacity: ring.value,
    transform: [{ scale: 0.92 + ring.value * 0.14 }],
  }));

  return (
    <Animated.View
      style={[
        styles.wrap,
        isLeft ? styles.laneLeft : styles.laneRight,
        !isLast && styles.wrapSpaced,
        wrapStyle,
      ]}>
      <AnimatedPressable
        disabled={isLocked && !isCheckpoint}
        onPress={onPress}
        onPressIn={() => {
          if (!isLocked) press.value = withSpring(1, { damping: 16, stiffness: 280 });
        }}
        onPressOut={() => {
          press.value = withSpring(0, { damping: 14, stiffness: 240 });
        }}
        accessibilityRole="button"
        accessibilityLabel={`${isCheckpoint ? 'Checkpoint' : `Lesson ${level.level}`}: ${level.title}`}
        accessibilityState={{ disabled: isLocked }}
        style={[styles.pressArea, isLeft ? styles.rowLeft : styles.rowRight]}>
        <View style={styles.stoneStack}>
          {isCurrent && !isCheckpoint ? (
            <Animated.View style={[styles.halo, ringStyle]} pointerEvents="none" />
          ) : null}
          {isCheckpoint ? <View style={styles.checkpointGlow} pointerEvents="none" /> : null}

          <View
            style={[
              styles.stone,
              isCheckpoint && styles.stoneCheckpoint,
              isCurrent && styles.stoneCurrent,
              isCompleted && styles.stoneCompleted,
              isLocked && styles.stoneLocked,
              !isLocked && !isCompleted && !isCurrent && styles.stoneAvailable,
            ]}>
            {isCheckpoint ? (
              <Icon
                ios={isCompleted ? 'star.circle.fill' : 'flag.fill'}
                android={isCompleted ? 'star' : 'flag'}
                size={22}
                color={isLocked ? Colors.muted : Colors.white}
              />
            ) : isCompleted ? (
              <Icon ios="checkmark" android="check" size={26} color={Colors.white} />
            ) : isLocked ? (
              <Icon ios="lock.fill" android="lock" size={18} color={Colors.muted} />
            ) : (
              <Text style={styles.stoneNumber}>{level.level}</Text>
            )}
          </View>

          {isCurrent && !isCheckpoint ? (
            <View style={[styles.nowChip, isLeft ? styles.nowChipLeft : styles.nowChipRight]}>
              <Text style={styles.nowText}>NOW</Text>
            </View>
          ) : null}
        </View>

        <View style={[styles.copy, isLeft ? styles.copyLeft : styles.copyRight]}>
          <Text
            style={[
              styles.title,
              isLeft ? styles.textLeft : styles.textRight,
              isLocked && styles.titleLocked,
              isCurrent && styles.titleCurrent,
              isCheckpoint && styles.titleCheckpoint,
            ]}
            numberOfLines={2}>
            {level.title}
          </Text>
          <Text
            style={[
              styles.gujarati,
              isLeft ? styles.textLeft : styles.textRight,
              isLocked && styles.titleLocked,
              isCompleted && styles.gujaratiDone,
            ]}
            numberOfLines={1}>
            {badgeLabel ?? level.gujarati}
          </Text>
        </View>
      </AnimatedPressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '78%',
  },
  wrapSpaced: {
    marginBottom: Spacing.xs,
  },
  laneLeft: {
    alignSelf: 'flex-start',
    marginLeft: Spacing.xs,
  },
  laneRight: {
    alignSelf: 'flex-end',
    marginRight: Spacing.xs,
  },
  pressArea: {
    alignItems: 'center',
    gap: Spacing.md,
    minHeight: ROW_MIN,
  },
  rowLeft: {
    flexDirection: 'row',
  },
  rowRight: {
    flexDirection: 'row-reverse',
  },
  stoneStack: {
    width: STONE_CP + 12,
    height: STONE_CP + 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: STONE + 20,
    height: STONE + 20,
    borderRadius: Radii.full,
    borderWidth: 3,
    borderColor: Colors.kesar,
    backgroundColor: 'transparent',
  },
  checkpointGlow: {
    position: 'absolute',
    width: STONE_CP + 16,
    height: STONE_CP + 16,
    borderRadius: Radii.full,
    backgroundColor: Colors.tealSoft,
    opacity: 0.85,
  },
  stone: {
    width: STONE,
    height: STONE,
    borderRadius: Radii.full,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: Colors.white,
    ...Shadows.soft,
  },
  stoneAvailable: {
    backgroundColor: Colors.accentMid,
  },
  stoneCheckpoint: {
    width: STONE_CP,
    height: STONE_CP,
    backgroundColor: Colors.teal,
    borderColor: Colors.kesarSoft,
    borderWidth: 5,
  },
  stoneCurrent: {
    backgroundColor: Colors.accentDeep,
    borderColor: Colors.kesar,
    borderWidth: 5,
  },
  stoneCompleted: {
    backgroundColor: Colors.success,
    borderColor: '#C8E6C9',
  },
  stoneLocked: {
    backgroundColor: '#E8E0D6',
    borderColor: Colors.border,
    shadowOpacity: 0,
    elevation: 0,
  },
  stoneNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.white,
  },
  nowChip: {
    position: 'absolute',
    top: 0,
    backgroundColor: Colors.teal,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.full,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  nowChipLeft: {
    right: 0,
  },
  nowChipRight: {
    left: 0,
  },
  nowText: {
    ...Typography.caption,
    color: Colors.white,
    fontWeight: '800',
    fontSize: 10,
    letterSpacing: 0.6,
  },
  copy: {
    flex: 1,
    gap: 3,
    justifyContent: 'center',
    paddingVertical: Spacing.xs,
  },
  copyLeft: {
    paddingRight: Spacing.sm,
  },
  copyRight: {
    paddingLeft: Spacing.sm,
  },
  textLeft: {
    textAlign: 'left',
  },
  textRight: {
    textAlign: 'right',
  },
  title: {
    ...Typography.subtitle,
    fontSize: 15,
    lineHeight: 20,
  },
  titleCurrent: {
    color: Colors.accentDeep,
  },
  titleCheckpoint: {
    color: Colors.tealDeep,
  },
  titleLocked: {
    color: Colors.muted,
  },
  gujarati: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  gujaratiDone: {
    color: Colors.success,
  },
});
