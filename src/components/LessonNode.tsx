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

type LevelDisplay = {
  level: number;
  title: string;
  gujarati: string;
  status: LevelStatus;
};

type LevelNodeProps = {
  level: LevelDisplay;
  isLast?: boolean;
  onPress?: () => void;
};

export function LessonNode({ level, isLast, onPress }: LevelNodeProps) {
  const isCurrent = level.status === 'current';
  const isLocked = level.status === 'locked';
  const isCompleted = level.status === 'completed';

  const press = useSharedValue(0);
  const pulse = useSharedValue(1);
  const enter = useSharedValue(0);

  useEffect(() => {
    enter.value = withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) });
    if (isCurrent) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.06, { duration: 900, easing: Easing.inOut(Easing.quad) }),
          withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) })
        ),
        -1,
        false
      );
    }
  }, [enter, isCurrent, pulse]);

  const rowStyle = useAnimatedStyle(() => ({
    opacity: enter.value,
    transform: [
      { translateY: (1 - enter.value) * 10 },
      { scale: 1 - press.value * 0.02 },
    ],
  }));

  const chipStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <Animated.View style={[styles.row, !isLast && styles.rowSpaced, rowStyle]}>
      <AnimatedPressable
        disabled={isLocked}
        onPress={onPress}
        onPressIn={() => {
          if (!isLocked) press.value = withSpring(1, { damping: 16, stiffness: 280 });
        }}
        onPressOut={() => {
          press.value = withSpring(0, { damping: 14, stiffness: 240 });
        }}
        accessibilityRole="button"
        accessibilityLabel={`Level ${level.level}: ${level.title}`}
        accessibilityState={{ disabled: isLocked }}
        style={[
          styles.node,
          isCurrent && styles.nodeCurrent,
          isLocked && styles.nodeLocked,
          isCompleted && styles.nodeCompleted,
        ]}>
        <View
          style={[
            styles.badge,
            isCurrent && styles.badgeCurrent,
            isCompleted && styles.badgeCompleted,
            isLocked && styles.badgeLocked,
          ]}>
          {isCompleted ? (
            <Icon ios="checkmark" android="check" size={18} color={Colors.white} />
          ) : isLocked ? (
            <Icon ios="lock.fill" android="lock" size={14} color={Colors.muted} />
          ) : (
            <Icon ios="play.fill" android="play_arrow" size={16} color={Colors.accentDeep} />
          )}
        </View>

        <View style={styles.copy}>
          <Text style={[styles.title, isLocked && styles.titleLocked]} numberOfLines={1}>
            {level.title}
          </Text>
          <Text style={[styles.gujarati, isLocked && styles.titleLocked]} numberOfLines={1}>
            {level.gujarati}
          </Text>
        </View>

        {isCurrent ? (
          <Animated.View style={[styles.currentChip, chipStyle]}>
            <Text style={styles.currentText}>NOW</Text>
          </Animated.View>
        ) : null}
      </AnimatedPressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingLeft: 0,
  },
  rowSpaced: {
    marginBottom: Spacing.sm,
  },
  node: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.cardMuted,
    borderRadius: Radii.pill,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    minHeight: 60,
  },
  nodeCurrent: {
    borderColor: Colors.kesar,
    borderWidth: 2.5,
    backgroundColor: Colors.white,
    ...Shadows.card,
  },
  nodeCompleted: {
    borderColor: '#A8D9CB',
    backgroundColor: Colors.successSoft,
  },
  nodeLocked: {
    backgroundColor: Colors.cardMuted,
    borderColor: Colors.border,
    opacity: 0.92,
  },
  badge: {
    width: 36,
    height: 36,
    borderRadius: Radii.full,
    backgroundColor: Colors.kesar,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeCurrent: {
    backgroundColor: Colors.kesar,
  },
  badgeCompleted: {
    backgroundColor: Colors.success,
  },
  badgeLocked: {
    backgroundColor: '#D5E0DE',
  },
  copy: {
    flex: 1,
    gap: 1,
  },
  title: {
    ...Typography.subtitle,
    fontSize: 16,
  },
  titleLocked: {
    color: Colors.muted,
  },
  gujarati: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  currentChip: {
    backgroundColor: Colors.kesarSoft,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: Radii.full,
  },
  currentText: {
    ...Typography.caption,
    color: Colors.kesarDeep,
    fontWeight: '800',
    fontSize: 11,
    letterSpacing: 0.6,
  },
});
