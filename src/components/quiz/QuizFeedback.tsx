import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import type { AnswerResult } from '@/data/quizEngine';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';

type QuizFeedbackProps = {
  result: AnswerResult;
};

export function QuizFeedback({ result }: QuizFeedbackProps) {
  const { correct, xpEarned, correctAnswer, explanation } = result;

  return (
    <View style={[styles.container, correct ? styles.correctBg : styles.wrongBg]}>
      <View style={styles.headerRow}>
        <View style={[styles.iconCircle, correct ? styles.iconCorrect : styles.iconWrong]}>
          <Icon
            ios={correct ? 'checkmark' : 'xmark'}
            android={correct ? 'check' : 'close'}
            size={22}
            color={Colors.white}
          />
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.title, correct ? styles.titleCorrect : styles.titleWrong]}>
            {correct ? 'Correct!' : 'Not quite'}
          </Text>
          {correct && xpEarned > 0 ? (
            <Text style={styles.xp}>+{xpEarned} XP</Text>
          ) : null}
        </View>
      </View>

      {!correct ? (
        <View style={styles.answerRow}>
          <Text style={styles.answerLabel}>Correct answer</Text>
          <Text style={styles.answerValue}>{correctAnswer}</Text>
        </View>
      ) : null}

      <Text style={styles.explanation}>{explanation}</Text>

      {/* Placeholder for future Gemini explanations */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Radii.xl,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  correctBg: {
    backgroundColor: Colors.successSoft,
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  wrongBg: {
    backgroundColor: Colors.errorSoft,
    borderWidth: 1,
    borderColor: '#FFCDD2',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCorrect: {
    backgroundColor: Colors.success,
  },
  iconWrong: {
    backgroundColor: Colors.error,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...Typography.title,
    fontSize: 20,
  },
  titleCorrect: {
    color: Colors.success,
  },
  titleWrong: {
    color: Colors.error,
  },
  xp: {
    ...Typography.caption,
    color: Colors.success,
    fontWeight: '700',
  },
  answerRow: {
    gap: 2,
  },
  answerLabel: {
    ...Typography.label,
    color: Colors.error,
  },
  answerValue: {
    ...Typography.subtitle,
    color: Colors.text,
  },
  explanation: {
    ...Typography.body,
    color: Colors.textSecondary,
  },
});
