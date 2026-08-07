import { useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SpeakButton } from '@/components/SpeakButton';
import type { SentenceQuestion } from '@/data/types';
import { useTts } from '@/hooks/useTts';
import { playTap } from '@/services/audio/sfx';
import { Colors, Radii, Spacing, TouchTarget, Typography } from '@/constants/theme';

const GUJARATI_RE = /[\u0A80-\u0AFF]/;

type Props = {
  question: SentenceQuestion;
  selectedWords: string[];
  revealed: boolean;
  onTapWord: (word: string, fromSelected: boolean) => void;
};

export function SentenceOrderRenderer({
  question,
  selectedWords,
  revealed,
  onTapWord,
}: Props) {
  const { speak, status: ttsStatus, error: ttsError } = useTts();

  /** English gloss only — never show the Gujarati answer under the prompt. */
  const gloss = useMemo(() => {
    const text = question.spokenText?.trim();
    if (!text || GUJARATI_RE.test(text)) return null;
    return text;
  }, [question.spokenText]);

  const availableWords = useMemo(() => {
    const used = [...selectedWords];
    return question.wordBlocks.filter((w) => {
      const idx = used.indexOf(w);
      if (idx >= 0) {
        used.splice(idx, 1);
        return false;
      }
      return true;
    });
  }, [question.wordBlocks, selectedWords]);

  const handleTapAvailable = useCallback(
    (word: string) => {
      if (!revealed) {
        void playTap();
        onTapWord(word, false);
      }
    },
    [revealed, onTapWord]
  );

  const handleTapSelected = useCallback(
    (word: string) => {
      if (!revealed) {
        void playTap();
        onTapWord(word, true);
      }
    },
    [revealed, onTapWord]
  );

  const handleListen = useCallback(() => {
    const text = question.gujaratiText?.trim() || question.correctOrder.join(' ');
    if (!text) return;
    void speak(text, 'gu');
  }, [question.correctOrder, question.gujaratiText, speak]);

  return (
    <View style={styles.container}>
      <Text style={styles.prompt}>{question.question}</Text>

      {gloss ? <Text style={styles.meaning}>{gloss}</Text> : null}

      <SpeakButton
        onPress={handleListen}
        loading={ttsStatus === 'loading'}
        playing={ttsStatus === 'playing'}
        label="Hear sentence"
      />
      {ttsError ? <Text style={styles.error}>{ttsError}</Text> : null}

      <View style={styles.selectedArea}>
        {selectedWords.length === 0 ? (
          <Text style={styles.placeholder}>Tap words to build the sentence</Text>
        ) : (
          <View style={styles.chipRow}>
            {selectedWords.map((word, i) => (
              <Pressable
                key={`selected-${i}`}
                disabled={revealed}
                onPress={() => handleTapSelected(word)}
                style={({ pressed }) => [
                  styles.chip,
                  styles.chipSelected,
                  revealed && selectedWords[i] === question.correctOrder[i] && styles.chipCorrect,
                  revealed && selectedWords[i] !== question.correctOrder[i] && styles.chipWrong,
                  pressed && styles.chipPressed,
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    styles.chipTextSelected,
                    revealed &&
                      selectedWords[i] !== question.correctOrder[i] &&
                      styles.chipTextWrong,
                  ]}>
                  {word}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      <View style={styles.chipRow}>
        {availableWords.map((word, i) => (
          <Pressable
            key={`avail-${i}`}
            disabled={revealed}
            onPress={() => handleTapAvailable(word)}
            style={({ pressed }) => [styles.chip, pressed && styles.chipPressed]}>
            <Text style={styles.chipText}>{word}</Text>
          </Pressable>
        ))}
      </View>

      {revealed ? (
        <View style={styles.correctRow}>
          <Text style={styles.correctLabel}>Correct answer</Text>
          <Text style={styles.correctValue}>{question.correctOrder.join(' ')}</Text>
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
  meaning: {
    ...Typography.body,
    fontStyle: 'italic',
    color: Colors.muted,
  },
  error: {
    ...Typography.caption,
    color: Colors.error,
  },
  selectedArea: {
    minHeight: TouchTarget + 20,
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: Radii.xl,
    borderStyle: 'dashed',
    padding: Spacing.md,
    justifyContent: 'center',
    backgroundColor: Colors.bg2,
  },
  placeholder: {
    ...Typography.caption,
    textAlign: 'center',
    paddingVertical: Spacing.sm,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radii.lg,
    backgroundColor: Colors.card,
    borderWidth: 2,
    borderColor: Colors.border,
    minHeight: TouchTarget,
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: Colors.accentSoft,
    borderColor: Colors.accent,
  },
  chipCorrect: {
    backgroundColor: Colors.successSoft,
    borderColor: Colors.success,
  },
  chipWrong: {
    backgroundColor: Colors.errorSoft,
    borderColor: Colors.error,
  },
  chipPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  chipText: {
    ...Typography.gujarati,
    fontSize: 18,
    color: Colors.text,
  },
  chipTextSelected: {
    color: Colors.burnt,
    fontWeight: '700',
  },
  chipTextWrong: {
    color: Colors.error,
  },
  correctRow: {
    gap: 2,
  },
  correctLabel: {
    ...Typography.label,
    color: Colors.success,
  },
  correctValue: {
    ...Typography.gujarati,
    fontSize: 20,
    color: Colors.success,
  },
});
