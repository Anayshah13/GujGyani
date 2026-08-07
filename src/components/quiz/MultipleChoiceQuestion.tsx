import { useCallback, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { SpeakButton } from '@/components/SpeakButton';
import type { TheoryQuestion } from '@/data/types';
import { useTts } from '@/hooks/useTts';
import { AnswerOption } from './AnswerOption';
import { Colors, Spacing, Typography } from '@/constants/theme';

const GUJARATI_RE = /[\u0A80-\u0AFF]/;

type Props = {
  question: TheoryQuestion;
  selectedIndex: number | null;
  revealed: boolean;
  onSelect: (answer: string) => void;
};

/**
 * Show Gujarati + Hear only for recognize (stimulus) items.
 * Hide when the stimulus would reveal a Gujarati answer among the options.
 */
function theoryStimulus(question: TheoryQuestion): string | null {
  const text = question.gujaratiText?.trim();
  if (!text) return null;
  if (!GUJARATI_RE.test(question.answer)) return text;

  const parts = text.split(/\s*\/\s*/).map((p) => p.trim()).filter(Boolean);
  const revealsAnswer = parts.some(
    (p) => p === question.answer || question.options.includes(p)
  );
  return revealsAnswer ? null : text;
}

export function TheoryQuestionRenderer({
  question,
  selectedIndex,
  revealed,
  onSelect,
}: Props) {
  const correctIndex = question.options.indexOf(question.answer);
  const { speak, status: ttsStatus, error: ttsError } = useTts();
  const stimulus = useMemo(() => theoryStimulus(question), [question]);

  const handleListen = useCallback(() => {
    if (!stimulus) return;
    void speak(stimulus, 'gu');
  }, [stimulus, speak]);

  return (
    <View style={styles.container}>
      <Text style={styles.prompt}>{question.question}</Text>

      {stimulus ? (
        <View style={styles.listenRow}>
          <Text style={styles.gujarati}>{stimulus}</Text>
          <SpeakButton
            onPress={handleListen}
            loading={ttsStatus === 'loading'}
            playing={ttsStatus === 'playing'}
            label="Hear"
          />
        </View>
      ) : null}

      {ttsError ? <Text style={styles.error}>{ttsError}</Text> : null}

      <View style={styles.options}>
        {question.options.map((option, i) => (
          <AnswerOption
            key={`${question.id}-${i}`}
            label={option}
            index={i}
            selected={selectedIndex === i}
            correctIndex={correctIndex}
            revealed={revealed}
            onPress={(idx) => onSelect(question.options[idx])}
          />
        ))}
      </View>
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
  listenRow: {
    gap: Spacing.md,
    alignItems: 'flex-start',
  },
  gujarati: {
    ...Typography.gujaratiLg,
    color: Colors.burnt,
    fontSize: 32,
    flexShrink: 1,
  },
  error: {
    ...Typography.caption,
    color: Colors.error,
  },
  options: {
    gap: Spacing.sm,
  },
});
