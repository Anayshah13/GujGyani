import { StyleSheet, Text, View } from 'react-native';

import { StatPill } from '@/components/StatPill';
import { Colors, Spacing, Typography } from '@/constants/theme';

type AppHeaderProps = {
  greeting?: string;
  title?: string;
  showStats?: boolean;
  streak?: number;
  xp?: number;
};

/** Page title block under the global chrome (greeting + heading + optional chips). */
export function AppHeader({
  greeting,
  title,
  showStats = false,
  streak = 0,
  xp = 0,
}: AppHeaderProps) {
  return (
    <View style={styles.wrap}>
      {greeting ? <Text style={styles.greeting}>{greeting}</Text> : null}
      {title ? <Text style={styles.title}>{title}</Text> : null}

      {showStats ? (
        <View style={styles.stats}>
          <StatPill icon="🔥" label="Streak" value={`${streak} days`} tone="gold" />
          <StatPill icon="⚡" label="XP" value={xp} tone="accent" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  greeting: {
    ...Typography.body,
    color: Colors.textSecondary,
    fontSize: 15,
  },
  title: {
    ...Typography.hero,
    fontSize: 30,
    color: Colors.text,
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
});
