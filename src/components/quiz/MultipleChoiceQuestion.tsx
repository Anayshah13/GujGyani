import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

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
 * EN → GU (or short GU → EN) multiple choice.
 * Never show grammar-rule walls as orange stimulus.
 * When options are Gujarati, each option has TTS.
 */
function theoryStimulus(question: TheoryQuestion): string | null {
  const text = question.gujaratiText?.trim();
  if (!text) return null;
  // Reject long / multi-line dumps (old "core principle" style)
  if (text.length > 48 || text.includes('\n')) return null;
  if (!GUJARATI_RE.test(text)) return null;
  // Hide when options are already Gujarati (answer among options)
  if (GUJARATI_RE.test(question.answer)) return null;
  if (question.options.some((o) => GUJARATI_RE.test(o))) return null;
  return text;
}

export function TheoryQuestionRenderer({
  question,
  selectedIndex,
  revealed,
  onSelect,
}: Props) {
  const correctIndex = question.options.indexOf(question.answer);
  const { speak, isBusy: ttsBusy, error: ttsError } = useTts();
  const [speakingLabel, setSpeakingLabel] = useState<string | null>(null);
  const stimulus = useMemo(() => theoryStimulus(question), [question]);
  const optionsAreGujarati = useMemo(
    () => question.options.some((o) => GUJARATI_RE.test(o)),
    [question.options]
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

      {stimulus ? (
        <Text style={styles.stimulusHint}>{stimulus}</Text>
      ) : null}

      {ttsError ? <Text style={styles.error}>{ttsError}</Text> : null}

      {optionsAreGujarati ? (
        <Text style={styles.hint}>Tap an answer · speaker to hear</Text>
      ) : null}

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
  stimulusHint: {
    ...Typography.gujarati,
    fontSize: 22,
    color: Colors.text,
  },
  hint: {
    ...Typography.caption,
  },
  error: {
    ...Typography.caption,
    color: Colors.error,
  },
  options: {
    gap: Spacing.sm,
  },
});
