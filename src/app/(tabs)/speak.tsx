import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { Icon } from '@/components/Icon';
import { Mascot } from '@/components/Mascot';
import { Screen } from '@/components/Screen';
import { SPEAK_PROMPT } from '@/constants/mockData';
import { Colors, Radii, Shadows, Spacing, TouchTarget, Typography } from '@/constants/theme';

export default function SpeakScreen() {
  return (
    <Screen>
      <AppHeader title="Speaking Practice" greeting="Listen, then speak aloud" />

      <View style={styles.promptCard}>
        <View style={styles.promptTop}>
          <Mascot size="sm" />
          <Text style={Typography.label}>Try this phrase</Text>
        </View>

        <Text style={styles.gujarati}>{SPEAK_PROMPT.gujarati}</Text>
        <Text style={styles.roman}>{SPEAK_PROMPT.romanization}</Text>
        <Text style={styles.meaning}>{SPEAK_PROMPT.meaning}</Text>
      </View>

      <View style={styles.controls}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Listen to phrase"
          style={({ pressed }) => [styles.listenBtn, pressed && styles.pressed]}>
          <Icon ios="speaker.wave.2.fill" android="volume_up" size={22} color={Colors.accent} />
          <Text style={styles.listenLabel}>Listen</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Hold to speak"
          style={({ pressed }) => [styles.micBtn, pressed && styles.micPressed]}>
          <Icon ios="mic.fill" android="mic" size={32} color={Colors.white} />
          <Text style={styles.micLabel}>Hold to Speak</Text>
        </Pressable>
      </View>

      <View style={styles.feedback}>
        <Text style={Typography.label}>Pronunciation feedback</Text>
        <Text style={styles.feedbackPlaceholder}>
          Your score and tips will appear here after you speak.
        </Text>
        <Text style={styles.tip}>{SPEAK_PROMPT.tip}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  promptCard: {
    backgroundColor: Colors.card,
    borderRadius: Radii.xxl,
    borderWidth: 2,
    borderColor: Colors.border,
    padding: Spacing.xxl,
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xxl,
    ...Shadows.card,
  },
  promptTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  gujarati: {
    ...Typography.gujaratiLg,
    color: Colors.burnt,
    textAlign: 'center',
  },
  roman: {
    ...Typography.subtitle,
    color: Colors.accent,
  },
  meaning: {
    ...Typography.body,
    textAlign: 'center',
  },
  controls: {
    alignItems: 'center',
    gap: Spacing.lg,
    marginBottom: Spacing.xxl,
  },
  listenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    minHeight: TouchTarget,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.full,
    backgroundColor: Colors.accentSoft,
    borderWidth: 1,
    borderColor: '#FFCC80',
  },
  listenLabel: {
    ...Typography.subtitle,
    color: Colors.accent,
    fontSize: 15,
  },
  micBtn: {
    width: 148,
    height: 148,
    borderRadius: 74,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    ...Shadows.soft,
  },
  micPressed: {
    backgroundColor: Colors.burnt,
    transform: [{ scale: 0.97 }],
  },
  micLabel: {
    ...Typography.caption,
    color: Colors.white,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.88,
  },
  feedback: {
    backgroundColor: Colors.bg2,
    borderRadius: Radii.xl,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.border,
    padding: Spacing.xl,
    gap: Spacing.sm,
    minHeight: 120,
  },
  feedbackPlaceholder: {
    ...Typography.body,
    color: Colors.muted,
  },
  tip: {
    ...Typography.caption,
    marginTop: Spacing.xs,
  },
});
