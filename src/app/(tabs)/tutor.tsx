import { StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { Mascot } from '@/components/Mascot';
import { Screen } from '@/components/Screen';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';

/** Phase 1: Tutor is gated until LLM wiring. */
export default function TutorScreen() {
  return (
    <Screen>
      <AppHeader title="AI Tutor" greeting="Coming in a later phase" />

      <View style={styles.card}>
        <Mascot size="lg" variant="teach" animated={false} />
        <Text style={styles.title}>Tutor is on the way</Text>
        <Text style={styles.body}>
          Level-aware explanations and offline LLM tips are planned after the core habit loop is
          solid. For now, Learn and Practice are the main path.
        </Text>
        <Text style={styles.meta}>Phase 4 · Offline + cloud tutor</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radii.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xxl,
    alignItems: 'center',
    gap: Spacing.md,
    ...Shadows.card,
  },
  title: {
    ...Typography.title,
    color: Colors.accentDeep,
    textAlign: 'center',
  },
  body: {
    ...Typography.body,
    textAlign: 'center',
  },
  meta: {
    ...Typography.label,
    color: Colors.muted,
    marginTop: Spacing.sm,
  },
});
