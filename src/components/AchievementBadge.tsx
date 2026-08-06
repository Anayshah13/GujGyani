import { StyleSheet, Text, View } from 'react-native';

import type { Achievement } from '@/constants/mockData';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';

type AchievementBadgeProps = {
  achievement: Achievement;
};

export function AchievementBadge({ achievement }: AchievementBadgeProps) {
  return (
    <View style={[styles.badge, !achievement.earned && styles.locked]}>
      <View style={[styles.icon, !achievement.earned && styles.iconLocked]}>
        <Text style={styles.emoji}>{achievement.earned ? '✦' : '○'}</Text>
      </View>
      <View style={styles.text}>
        <Text style={[styles.title, !achievement.earned && styles.titleLocked]}>
          {achievement.title}
        </Text>
        <Text style={styles.description}>{achievement.description}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
  },
  locked: {
    opacity: 0.55,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: Radii.full,
    backgroundColor: Colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFCC80',
  },
  iconLocked: {
    backgroundColor: Colors.bg2,
    borderColor: Colors.locked,
  },
  emoji: {
    fontSize: 18,
    color: Colors.accent,
    fontWeight: '800',
  },
  text: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...Typography.subtitle,
    fontSize: 15,
  },
  titleLocked: {
    color: Colors.muted,
  },
  description: {
    ...Typography.caption,
  },
});
