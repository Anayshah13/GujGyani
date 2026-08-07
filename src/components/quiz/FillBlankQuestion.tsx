import { useCallback, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { SpeakButton } from '@/components/SpeakButton';
import type { BlanksQuestion } from '@/data/types';
import { useTts } from '@/hooks/useTts';
import { AnswerOption } from './AnswerOption';
import { Colors, Spacing, Typography } from '@/constants/theme';

type Props = {
  question: BlanksQuestion;
  selectedIndex: number | null;
  revealed: boolean;
  onSelect: (answer: string) => void;
};

function shuffleOptions(question: BlanksQuestion): string[] {
  const allOptions = [question.answer, ...question.hints];
  const seed = question.id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return [...allOptions].sort((a, b) => {
    const ha = (a.charCodeAt(0) * 31 + seed) % 100;
    const hb = (b.charCodeAt(0) * 31 + seed) % 100;
    return ha - hb;
  });
}

export function FillBlankRenderer({ question, selectedIndex, revealed, onSelect }: Props) {
  const shuffled = useMemo(() => shuffleOptions(question), [question]);
  const shuffledCorrectIdx = shuffled.indexOf(question.answer);
  const { speak, status: ttsStatus, error: ttsError } = useTts();

  const listenText = question.gujaratiText?.trim() || question.sentenceWithBlank;

  const handleListen = useCallback(() => {
    if (!listenText) return;
    void speak(listenText, 'gu');
  }, [listenText, speak]);

  return (
    <View style={styles.container}>
      <Text style={styles.prompt}>{question.question}</Text>

      <View style={styles.sentenceBox}>
        <Text style={styles.sentence}>{question.sentenceWithBlank}</Text>
        <SpeakButton
          onPress={handleListen}
          loading={ttsStatus === 'loading'}
          playing={ttsStatus === 'playing'}
          label="Hear"
          style={styles.listenBtn}
        />
      </View>

      {ttsError ? <Text style={styles.error}>{ttsError}</Text> : null}

      <View style={styles.options}>
        {shuffled.map((option, i) => (
          <AnswerOption
            key={`${question.id}-${i}`}
            label={option}
            index={i}
            selected={selectedIndex === i}
            correctIndex={shuffledCorrectIdx}
            revealed={revealed}
            onPress={(idx) => onSelect(shuffled[idx])}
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
  sentenceBox: {
    backgroundColor: Colors.bg2,
    borderRadius: 12,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.md,
    alignItems: 'center',
  },
  sentence: {
    ...Typography.gujarati,
    fontSize: 22,
    textAlign: 'center',
  },
  listenBtn: {
    alignSelf: 'center',
  },
  error: {
    ...Typography.caption,
    color: Colors.error,
  },
  options: {
    gap: Spacing.sm,
  },
});
