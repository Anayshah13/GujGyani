import { useCallback, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { SpeakButton } from '@/components/SpeakButton';
import type { ListenChoiceQuestion } from '@/data/types';
import { useTts } from '@/hooks/useTts';
import { AnswerOption } from './AnswerOption';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';

type Props = {
  question: ListenChoiceQuestion;
  selectedIndex: number | null;
  revealed: boolean;
  onSelect: (answer: string) => void;
};

/** Hear Gujarati first, then choose from 4–5 meanings / forms. */
export function ListenChoiceRenderer({
  question,
  selectedIndex,
  revealed,
  onSelect,
}: Props) {
  const { speak, status: ttsStatus, error: ttsError } = useTts();
  const correctIndex = question.options.indexOf(question.answer);

  const handleListen = useCallback(() => {
    void speak(question.audioText, 'gu');
  }, [question.audioText, speak]);

  useEffect(() => {
    void speak(question.audioText, 'gu');
  }, [question.id, question.audioText, speak]);

  return (
    <View style={styles.container}>
      <Text style={styles.prompt}>{question.question}</Text>

      <View style={styles.listenCard}>
        <Text style={styles.listenHint}>Tap to hear again</Text>
        <SpeakButton
          onPress={handleListen}
          loading={ttsStatus === 'loading'}
          playing={ttsStatus === 'playing'}
          label="Listen"
        />
      </View>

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
  container: { gap: Spacing.lg },
  prompt: {
    ...Typography.subtitle,
    fontSize: 18,
    lineHeight: 26,
  },
  listenCard: {
    backgroundColor: Colors.tealSoft,
    borderRadius: Radii.xl,
    borderWidth: 1,
    borderColor: Colors.tealMid,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  listenHint: {
    ...Typography.caption,
    color: Colors.teal,
    fontWeight: '700',
  },
  error: {
    ...Typography.caption,
    color: Colors.error,
  },
  options: { gap: Spacing.sm },
});
