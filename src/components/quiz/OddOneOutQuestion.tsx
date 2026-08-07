import { StyleSheet, Text, View } from 'react-native';

import type { OddOneOutQuestion } from '@/data/types';
import { AnswerOption } from './AnswerOption';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';

type Props = {
  question: OddOneOutQuestion;
  selectedIndex: number | null;
  revealed: boolean;
  onSelect: (answer: string) => void;
};

/** Which option does not belong with the set. */
export function OddOneOutRenderer({
  question,
  selectedIndex,
  revealed,
  onSelect,
}: Props) {
  const correctIndex = question.options.indexOf(question.answer);

  return (
    <View style={styles.container}>
      <Text style={styles.prompt}>{question.question}</Text>
      <View style={styles.banner}>
        <Text style={styles.bannerText}>Find the odd one out</Text>
      </View>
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
  banner: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.kesarSoft,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.full,
  },
  bannerText: {
    ...Typography.caption,
    color: Colors.kesarDeep,
    fontWeight: '800',
  },
  options: { gap: Spacing.sm },
});
