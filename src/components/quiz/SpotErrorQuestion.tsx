import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { SpotErrorQuestion } from '@/data/types';
import { Colors, Radii, Spacing, TouchTarget, Typography } from '@/constants/theme';

type Props = {
  question: SpotErrorQuestion;
  selectedIndex: number | null;
  revealed: boolean;
  onSelect: (index: number) => void;
};

/** Tap the incorrect word in a short phrase. */
export function SpotErrorRenderer({
  question,
  selectedIndex,
  revealed,
  onSelect,
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.prompt}>{question.question}</Text>
      <Text style={styles.hint}>Tap the word that looks wrong</Text>

      <View style={styles.words}>
        {question.words.map((word, i) => {
          const selected = selectedIndex === i;
          const isError = i === question.errorIndex;
          const showCorrect = revealed && isError;
          const showWrong = revealed && selected && !isError;

          return (
            <Pressable
              key={`${question.id}-${i}-${word}`}
              disabled={revealed}
              onPress={() => onSelect(i)}
              style={({ pressed }) => [
                styles.chip,
                selected && styles.chipSelected,
                showCorrect && styles.chipCorrect,
                showWrong && styles.chipWrong,
                pressed && !revealed && styles.chipPressed,
              ]}>
              <Text
                style={[
                  styles.chipText,
                  showCorrect && styles.chipTextCorrect,
                  showWrong && styles.chipTextWrong,
                ]}>
                {word}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {revealed ? (
        <Text style={styles.fix}>
          Should be: <Text style={styles.fixStrong}>{question.correctWord}</Text>
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.lg },
  prompt: {
    ...Typography.subtitle,
    fontSize: 18,
    lineHeight: 26,
  },
  hint: { ...Typography.caption },
  words: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    justifyContent: 'center',
    paddingVertical: Spacing.md,
  },
  chip: {
    minHeight: TouchTarget,
    minWidth: TouchTarget + 8,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radii.lg,
    backgroundColor: Colors.card,
    borderWidth: 2,
    borderColor: Colors.border,
    justifyContent: 'center',
  },
  chipSelected: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accentSoft,
  },
  chipCorrect: {
    borderColor: Colors.success,
    backgroundColor: Colors.successSoft,
  },
  chipWrong: {
    borderColor: Colors.error,
    backgroundColor: Colors.errorSoft,
  },
  chipPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.97 }],
  },
  chipText: {
    ...Typography.gujarati,
    fontSize: 20,
    textAlign: 'center',
  },
  chipTextCorrect: { color: Colors.success },
  chipTextWrong: { color: Colors.error },
  fix: {
    ...Typography.body,
    textAlign: 'center',
  },
  fixStrong: {
    fontWeight: '800',
    color: Colors.success,
  },
});
