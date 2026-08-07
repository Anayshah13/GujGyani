import { StyleSheet, Text, View } from 'react-native';

import { useLayout } from '@/hooks/useLayout';
import { Colors, Fonts, Spacing, Typography } from '@/constants/theme';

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
    fontFamily: Fonts.bodySemi,
    color: Colors.tealMid,
    fontSize: 14,
  },
  title: {
    ...Typography.hero,
    fontSize: 30,
    color: Colors.text,
  },
  titleCompact: {
    fontSize: 25,
    letterSpacing: -0.4,
  },
});
