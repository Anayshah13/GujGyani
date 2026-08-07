import { StyleSheet, Text, View } from 'react-native';

import { StatPill } from '@/components/StatPill';
import { useLayout } from '@/hooks/useLayout';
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
  const { isCompact } = useLayout();

  return (
    <View style={[styles.wrap, isCompact && styles.wrapCompact]}>
      {greeting ? <Text style={styles.greeting}>{greeting}</Text> : null}
      {title ? (
        <Text
          style={[styles.title, isCompact && styles.titleCompact]}
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.85}>
          {title}
        </Text>
      ) : null}

      {showStats ? (
        <View style={styles.stats}>
          <StatPill icon="🔥" label="Streak" value={`${streak} days`} tone="gold" style={styles.stat} />
          <StatPill icon="⚡" label="XP" value={xp} tone="accent" style={styles.stat} />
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
  wrapCompact: {
    marginBottom: Spacing.md,
  },
  greeting: {
    ...Typography.body,
    color: Colors.accentMid,
    fontSize: 14,
    fontWeight: '600',
  },
  title: {
    ...Typography.hero,
    fontSize: 28,
    color: Colors.text,
  },
  titleCompact: {
    fontSize: 24,
    letterSpacing: -0.3,
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  stat: {
    flexGrow: 1,
    flexBasis: '40%',
  },
});
