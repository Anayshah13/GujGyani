import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { playTap } from '@/services/audio/sfx';
import { Colors, Radii, Spacing, TouchTarget, Typography } from '@/constants/theme';

type AnswerOptionProps = {
  label: string;
  index: number;
  selected: boolean;
  correctIndex?: number;
  revealed: boolean;
  onPress: (index: number) => void;
};

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function AnswerOptionInner({
  label,
  index,
  selected,
  correctIndex,
  revealed,
  onPress,
}: AnswerOptionProps) {
  const isCorrectAnswer = revealed && index === correctIndex;
  const isWrongSelection = revealed && selected && index !== correctIndex;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={revealed}
      onPress={() => {
        void playTap();
        onPress(index);
      }}
      style={({ pressed }) => [
        styles.option,
        selected && !revealed && styles.selected,
        isCorrectAnswer && styles.correct,
        isWrongSelection && styles.wrong,
        pressed && !revealed && styles.pressed,
      ]}>
      <View
        style={[
          styles.letter,
          selected && !revealed && styles.letterSelected,
          isCorrectAnswer && styles.letterCorrect,
          isWrongSelection && styles.letterWrong,
        ]}>
        {isCorrectAnswer ? (
          <Icon ios="checkmark" android="check" size={14} color={Colors.white} />
        ) : isWrongSelection ? (
          <Icon ios="xmark" android="close" size={14} color={Colors.white} />
        ) : (
          <Text style={[styles.letterText, selected && styles.letterTextSelected]}>
            {LETTERS[index]}
          </Text>
        )}
      </View>
      <Text style={[styles.label, isCorrectAnswer && styles.labelCorrect]} numberOfLines={3}>
        {label}
      </Text>
    </Pressable>
  );
}

export const AnswerOption = memo(AnswerOptionInner);

const styles = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    minHeight: TouchTarget + 4,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radii.xl,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
  },
  selected: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accentSoft,
  },
  correct: {
    borderColor: Colors.success,
    backgroundColor: Colors.successSoft,
  },
  wrong: {
    borderColor: Colors.error,
    backgroundColor: Colors.errorSoft,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  letter: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.bg2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  letterSelected: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  letterCorrect: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  letterWrong: {
    backgroundColor: Colors.error,
    borderColor: Colors.error,
  },
  letterText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.muted,
  },
  letterTextSelected: {
    color: Colors.white,
  },
  label: {
    flex: 1,
    ...Typography.body,
    color: Colors.text,
    fontWeight: '600',
  },
  labelCorrect: {
    color: Colors.success,
    fontWeight: '700',
  },
});
