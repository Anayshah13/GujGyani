import { StyleSheet, Text, View } from 'react-native';

import { useLayout } from '@/hooks/useLayout';
import { Colors, Spacing, Typography } from '@/constants/theme';

type AppHeaderProps = {
  greeting?: string;
  title?: string;
};

/** Page title block under the global chrome. */
export function AppHeader({ greeting, title }: AppHeaderProps) {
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
    color: Colors.tealMid,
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
});
