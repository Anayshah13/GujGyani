import { useCallback } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { SpeakButton } from '@/components/SpeakButton';
import { Icon } from '@/components/Icon';
import type { PronunciationQuestion } from '@/data/types';
import { useStt } from '@/hooks/useStt';
import { useTts } from '@/hooks/useTts';
import { Colors, Radii, Spacing, TouchTarget, Typography } from '@/constants/theme';

type Props = {
  question: PronunciationQuestion;
  userInput: string;
  revealed: boolean;
  onChangeText: (text: string) => void;
};

export function PronunciationRenderer({
  question,
  userInput,
  revealed,
  onChangeText,
}: Props) {
  const {
    speak,
    status: ttsStatus,
    error: ttsError,
    isBusy: ttsBusy,
  } = useTts();
  const {
    startRecording,
    stopRecording,
    error: sttError,
    isRecording,
    isTranscribing,
    isBusy: sttBusy,
  } = useStt({ mode: 'romanized', lang: 'gu' });

  const handleListen = useCallback(() => {
    void speak(question.gujaratiText, 'gu');
  }, [question.gujaratiText, speak]);

  const handleMicPressIn = useCallback(() => {
    if (revealed) return;
    void startRecording();
  }, [revealed, startRecording]);

  const handleMicPressOut = useCallback(async () => {
    if (revealed) return;
    const text = await stopRecording();
    if (text) onChangeText(text);
  }, [onChangeText, revealed, stopRecording]);

  return (
    <View style={styles.container}>
      <Text style={styles.prompt}>{question.question}</Text>

      <View style={styles.targetCard}>
        <Text style={styles.listenLabel}>Listen & type — or speak</Text>
        <Text style={[styles.gujarati, revealed ? styles.gujaratiRevealed : styles.gujaratiBlur]}>
          {question.gujaratiText}
        </Text>
        <SpeakButton
          onPress={handleListen}
          loading={ttsStatus === 'loading'}
          playing={ttsStatus === 'playing'}
          disabled={sttBusy}
        />
        <Text style={styles.listenHint}>
          Type romanization, or hold the mic and say the word
        </Text>
        {ttsError || sttError ? (
          <Text style={styles.errorText}>{ttsError || sttError}</Text>
        ) : null}
      </View>

      <View style={styles.inputRow}>
        <TextInput
          style={[styles.input, revealed && styles.inputDisabled]}
          value={userInput}
          onChangeText={onChangeText}
          editable={!revealed && !sttBusy}
          placeholder="e.g. namaste"
          placeholderTextColor={Colors.muted}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Hold to speak answer"
          disabled={revealed || ttsBusy || isTranscribing}
          onPressIn={handleMicPressIn}
          onPressOut={() => {
            void handleMicPressOut();
          }}
          style={({ pressed }) => [
            styles.micBtn,
            (pressed || isRecording) && styles.micPressed,
            (revealed || ttsBusy || isTranscribing) && styles.micDisabled,
          ]}>
          {isTranscribing ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <Icon ios="mic.fill" android="mic" size={22} color={Colors.white} />
          )}
        </Pressable>
      </View>

      {revealed ? (
        <View style={styles.answerRow}>
          <Text style={styles.answerLabel}>Expected</Text>
          <Text style={styles.answerValue}>{question.targetRomanized}</Text>
        </View>
      ) : null}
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
  targetCard: {
    backgroundColor: Colors.bg2,
    borderRadius: Radii.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xxl,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  listenLabel: {
    ...Typography.label,
    color: Colors.accent,
  },
  gujarati: {
    ...Typography.gujaratiLg,
    color: Colors.burnt,
  },
  gujaratiBlur: {
    opacity: 0.35,
  },
  gujaratiRevealed: {
    opacity: 1,
  },
  listenHint: {
    ...Typography.caption,
    textAlign: 'center',
  },
  errorText: {
    ...Typography.caption,
    color: Colors.error,
    textAlign: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  input: {
    flex: 1,
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: Radii.lg,
    backgroundColor: Colors.card,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    minHeight: 52,
  },
  inputDisabled: {
    opacity: 0.7,
  },
  micBtn: {
    width: TouchTarget + 8,
    height: TouchTarget + 8,
    borderRadius: Radii.full,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micPressed: {
    backgroundColor: Colors.accentDeep,
  },
  micDisabled: {
    opacity: 0.5,
  },
  answerRow: {
    gap: 2,
  },
  answerLabel: {
    ...Typography.label,
    color: Colors.success,
  },
  answerValue: {
    ...Typography.subtitle,
    color: Colors.success,
  },
});
