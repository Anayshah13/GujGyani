import { StyleSheet, Text, View } from 'react-native';

import type { TheoryQuestion } from '@/data/types';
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

  return (
    <View style={styles.container}>
      <Text style={styles.prompt}>{question.question}</Text>

      {question.gujaratiText ? (
        <Text style={styles.gujarati}>{question.gujaratiText}</Text>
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
  gujarati: {
    ...Typography.gujaratiLg,
    color: Colors.burnt,
    fontSize: 32,
    flexShrink: 1,
  },
  options: {
    gap: Spacing.sm,
  },
});
