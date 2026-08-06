import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import type { LevelStatus } from '@/data/progressStore';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';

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

  return (
    <View style={[styles.row, !isLast && styles.rowSpaced]}>
      <Pressable
        disabled={isLocked}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Level ${level.level}: ${level.title}`}
        accessibilityState={{ disabled: isLocked }}
        style={({ pressed }) => [
          styles.node,
          isCurrent && styles.nodeCurrent,
          isLocked && styles.nodeLocked,
          isCompleted && styles.nodeCompleted,
          pressed && !isLocked && styles.pressed,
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
            <Icon ios="play.fill" android="play_arrow" size={16} color={Colors.white} />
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
          <View style={styles.currentChip}>
            <Text style={styles.currentText}>NOW</Text>
          </View>
        ) : null}
      </Pressable>
    </View>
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
    paddingHorizontal: Spacing.lg,
    minHeight: 64,
  },
  nodeCurrent: {
    borderColor: Colors.accent,
    borderWidth: 2.5,
    backgroundColor: Colors.white,
    ...Shadows.card,
  },
  nodeCompleted: {
    borderColor: '#C8E6C9',
    backgroundColor: Colors.successSoft,
  },
  nodeLocked: {
    backgroundColor: Colors.cardMuted,
    borderColor: Colors.border,
    opacity: 0.92,
  },
  pressed: {
    opacity: 0.92,
  },
  badge: {
    width: 36,
    height: 36,
    borderRadius: Radii.full,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeCurrent: {
    backgroundColor: Colors.accent,
  },
  badgeCompleted: {
    backgroundColor: Colors.success,
  },
  badgeLocked: {
    backgroundColor: '#E8E0D6',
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
    backgroundColor: Colors.accentSoft,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: Radii.full,
  },
  currentText: {
    ...Typography.caption,
    color: Colors.accent,
    fontWeight: '800',
    fontSize: 11,
    letterSpacing: 0.6,
  },
});
