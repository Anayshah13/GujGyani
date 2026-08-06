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
          <Mascot size="sm" variant="face" animated={false} />
          <Text style={Typography.label}>TRY THIS PHRASE</Text>
        </View>

        <Text style={styles.gujarati}>{SPEAK_PROMPT.gujarati}</Text>
        <Text style={styles.roman}>{SPEAK_PROMPT.romanization}</Text>
        <Text style={styles.meaning}>{SPEAK_PROMPT.meaning}</Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Listen to phrase"
          style={({ pressed }) => [styles.listenBtn, pressed && styles.pressed]}>
          <Icon ios="speaker.wave.2.fill" android="volume_up" size={20} color={Colors.accent} />
          <Text style={styles.listenLabel}>Listen</Text>
        </Pressable>
      </View>

      <View style={styles.controls}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Hold to speak"
          style={({ pressed }) => [styles.micBtn, pressed && styles.micPressed]}>
          <Icon ios="mic.fill" android="mic" size={36} color={Colors.white} />
          <Text style={styles.micLabel}>Hold to Speak</Text>
        </Pressable>
        <Text style={styles.scoreHint}>{SPEAK_PROMPT.scoreHint}</Text>
      </View>

      <View style={styles.tipCard}>
        <Text style={styles.tipLabel}>PRONUNCIATION TIP</Text>
        <Text style={styles.tip}>{SPEAK_PROMPT.tip}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  promptCard: {
    backgroundColor: Colors.card,
    borderRadius: Radii.xxl,
    borderWidth: 1,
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
    marginBottom: Spacing.md,
  },
  gujarati: {
    ...Typography.gujaratiLg,
    textAlign: 'center',
  },
  roman: {
    ...Typography.subtitle,
    color: Colors.text,
    fontSize: 20,
  },
  meaning: {
    ...Typography.body,
    textAlign: 'center',
    fontSize: 16,
    marginBottom: Spacing.md,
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
    marginTop: Spacing.sm,
  },
  listenLabel: {
    ...Typography.subtitle,
    color: Colors.accent,
    fontSize: 15,
  },
  controls: {
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xxl,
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
    backgroundColor: Colors.accentDeep,
    transform: [{ scale: 0.97 }],
  },
  micLabel: {
    ...Typography.caption,
    color: Colors.white,
    fontWeight: '700',
    fontSize: 13,
  },
  scoreHint: {
    ...Typography.caption,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.88,
  },
  tipCard: {
    backgroundColor: Colors.bg2,
    borderRadius: Radii.xl,
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  tipLabel: {
    ...Typography.label,
    color: Colors.amber,
  },
  tip: {
    ...Typography.body,
    color: Colors.text,
  },
});
