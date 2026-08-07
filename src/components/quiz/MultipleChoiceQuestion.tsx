import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { SpeakButton } from '@/components/SpeakButton';
import type { TheoryQuestion } from '@/data/types';
import { useTts } from '@/hooks/useTts';
import { AnswerOption } from './AnswerOption';
import { Colors, Spacing, Typography } from '@/constants/theme';

type Props = {
  question: TheoryQuestion;
  selectedIndex: number | null;
  revealed: boolean;
  onSelect: (answer: string) => void;
};

export function TheoryQuestionRenderer({
  question,
  selectedIndex,
  revealed,
  onSelect,
}: Props) {
  const correctIndex = question.options.indexOf(question.answer);
  const { speak, status: ttsStatus, error: ttsError } = useTts();

  const handleListen = useCallback(() => {
    if (!question.gujaratiText) return;
    void speak(question.gujaratiText, 'gu');
  }, [question.gujaratiText, speak]);

  return (
    <View style={styles.container}>
      <Text style={styles.prompt}>{question.question}</Text>

      {question.gujaratiText ? (
        <View style={styles.listenRow}>
          <Text style={styles.gujarati}>{question.gujaratiText}</Text>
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
