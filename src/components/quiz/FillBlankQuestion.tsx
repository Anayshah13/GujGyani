import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { BlanksQuestion } from '@/data/types';
import { useTts } from '@/hooks/useTts';
import { AnswerOption } from './AnswerOption';
import { Colors, Spacing, Typography } from '@/constants/theme';

const GUJARATI_RE = /[\u0A80-\u0AFF]/;

type Props = {
  question: BlanksQuestion;
  selectedIndex: number | null;
  revealed: boolean;
  onSelect: (answer: string) => void;
};

function blankChoices(question: BlanksQuestion): string[] {
  if (question.options && question.options.length >= 2) {
    return question.options;
  }
  const fromHints = [question.answer, ...question.hints];
  return Array.from(new Set(fromHints.filter(Boolean)));
}

function shuffleOptions(question: BlanksQuestion): string[] {
  const allOptions = blankChoices(question);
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
  const { speak, isBusy: ttsBusy } = useTts();
  const [speakingLabel, setSpeakingLabel] = useState<string | null>(null);
  const optionsAreGujarati = useMemo(
    () => shuffled.some((o) => GUJARATI_RE.test(o)),
    [shuffled]
  );

  const handleSpeakOption = useCallback(
    (label: string) => {
      if (ttsBusy) return;
      setSpeakingLabel(label);
      void speak(label, 'gu').finally(() => setSpeakingLabel(null));
    },
    [speak, ttsBusy]
  );

  return (
    <View style={styles.container}>
      <Text style={styles.prompt}>{question.question}</Text>

      <View style={styles.sentenceBox}>
        <Text style={styles.sentence}>{question.sentenceWithBlank}</Text>
      </View>

      {optionsAreGujarati ? (
        <Text style={styles.hint}>Tap an answer · speaker to hear</Text>
      ) : null}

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
            onSpeak={optionsAreGujarati ? handleSpeakOption : undefined}
            speakBusy={ttsBusy && speakingLabel === option}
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
    alignItems: 'center',
  },
  sentence: {
    ...Typography.gujarati,
    fontSize: 22,
    textAlign: 'center',
  },
  hint: {
    ...Typography.caption,
  },
  options: {
    gap: Spacing.sm,
  },
});
