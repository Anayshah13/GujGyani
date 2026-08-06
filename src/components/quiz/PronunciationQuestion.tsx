import { StyleSheet, Text, TextInput, View } from 'react-native';

import type { PronunciationQuestion } from '@/data/types';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';

type Props = {
  question: PronunciationQuestion;
  userInput: string;
  revealed: boolean;
  onChangeText: (text: string) => void;
};

export function PronunciationRenderer({
  question,
  userInput,
  revealed,
  onChangeText,
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.prompt}>{question.question}</Text>

      <View style={styles.targetCard}>
        <Text style={styles.listenLabel}>Listen & type</Text>
        <Text style={[styles.gujarati, revealed ? styles.gujaratiRevealed : styles.gujaratiBlur]}>
          {question.gujaratiText}
        </Text>
        <Text style={styles.listenHint}>
          Type how it sounds in English letters
        </Text>
      </View>

      <TextInput
        style={[styles.input, revealed && styles.inputDisabled]}
        value={userInput}
        onChangeText={onChangeText}
        editable={!revealed}
        placeholder="e.g. namaste"
        placeholderTextColor={Colors.muted}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
      />

      {revealed ? (
        <View style={styles.answerRow}>
          <Text style={styles.answerLabel}>Expected</Text>
          <Text style={styles.answerValue}>{question.targetRomanized}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.lg,
  },
  prompt: {
    ...Typography.subtitle,
    fontSize: 18,
    lineHeight: 26,
  },
  targetCard: {
    backgroundColor: Colors.bg2,
    borderRadius: Radii.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xxl,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  listenLabel: {
    ...Typography.label,
    color: Colors.accent,
  },
  gujarati: {
    ...Typography.gujaratiLg,
    color: Colors.burnt,
  },
  gujaratiBlur: {
    opacity: 0.35,
  },
  gujaratiRevealed: {
    opacity: 1,
  },
  listenHint: {
    ...Typography.caption,
    textAlign: 'center',
  },
  input: {
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: Radii.lg,
    backgroundColor: Colors.card,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    minHeight: 52,
  },
  inputDisabled: {
    opacity: 0.7,
  },
  answerRow: {
    gap: 2,
  },
  answerLabel: {
    ...Typography.label,
    color: Colors.success,
  },
  answerValue: {
    ...Typography.subtitle,
    color: Colors.success,
  },
});
