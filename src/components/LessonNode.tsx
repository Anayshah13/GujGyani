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
    <View style={styles.row}>
      {!isLast ? (
        <View style={[styles.connector, isCompleted && styles.connectorDone]} />
      ) : null}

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
            <Text style={styles.badgeText}>{level.level}</Text>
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
            <Text style={styles.currentText}>Now</Text>
          </View>
        ) : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    position: 'relative',
    paddingLeft: 22,
    marginBottom: Spacing.sm,
  },
  connector: {
    position: 'absolute',
    left: 15,
    top: 40,
    width: 2,
    height: 36,
    backgroundColor: Colors.pathLine,
    borderRadius: Radii.full,
  },
  connectorDone: {
    backgroundColor: Colors.accent,
  },
  node: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: Radii.xl,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    minHeight: 56,
    ...Shadows.card,
  },
  nodeCurrent: {
    borderColor: Colors.accent,
    borderWidth: 2,
    backgroundColor: Colors.white,
    ...Shadows.soft,
  },
  nodeCompleted: {
    borderColor: '#C8E6C9',
    backgroundColor: Colors.successSoft,
  },
  nodeLocked: {
    backgroundColor: Colors.bg2,
    borderColor: Colors.locked,
  },
  pressed: {
    opacity: 0.92,
  },
  badge: {
    width: 32,
    height: 32,
    borderRadius: Radii.full,
    backgroundColor: Colors.amber,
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
    backgroundColor: Colors.locked,
  },
  badgeText: {
    color: Colors.white,
    fontWeight: '800',
    fontSize: 13,
  },
  copy: {
    flex: 1,
    gap: 1,
  },
  title: {
    ...Typography.subtitle,
    fontSize: 15,
  },
  titleLocked: {
    color: Colors.muted,
  },
  gujarati: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.burnt,
  },
  currentChip: {
    backgroundColor: Colors.accentSoft,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.full,
  },
  currentText: {
    ...Typography.caption,
    color: Colors.burnt,
    fontWeight: '800',
    fontSize: 11,
  },
});
