import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Speech from 'expo-speech';
import { AppHeader } from '@/components/AppHeader';
import { Icon } from '@/components/Icon';
import { Mascot } from '@/components/Mascot';
import { Screen } from '@/components/Screen';
import { SPEAK_PROMPT } from '@/constants/mockData';
import { Colors, Radii, Shadows, Spacing, TouchTarget, Typography } from '@/constants/theme';
import { useStt } from '@/hooks/useStt';
import { useTts } from '@/hooks/useTts';
import {
  isPronunciationAlmost,
  isPronunciationCorrect,
  scorePronunciation,
} from '@/data/speech';

type ScoreState = {
  transcript: string;
  score: number;
  correct: boolean;
  almost: boolean;
};

export default function SpeakScreen() {
  const {
    speak,
    status: ttsStatus,
    error: ttsError,
    isBusy: ttsBusy,
  } = useTts();
  const {
    startRecording,
    stopRecording,
    status: sttStatus,
    error: sttError,
    isRecording,
    isTranscribing,
    isBusy: sttBusy,
  } = useStt({ mode: 'gujarati', lang: 'gu' });
  const [scoreState, setScoreState] = useState<ScoreState | null>(null);

  useEffect(() => {
    const checkVoices = async () => {
      try {
        const voices = await Speech.getAvailableVoicesAsync();
        const gujaratiVoices = voices.filter(
          voice => voice.language.includes('gu')
        );
        console.log('Available Gujarati voices on device:', gujaratiVoices);
      } catch (err) {
        console.error('Error fetching available voices:', err);
      }
    };

    void checkVoices();
  }, []);

  const speakGujarati = () => {
    Speech.speak(SPEAK_PROMPT.gujarati, {
      language: 'gu-IN',
    });
  };

  const handleMicPressIn = useCallback(() => {
    setScoreState(null);
    void startRecording();
  }, [startRecording]);

  const handleMicPressOut = useCallback(async () => {
    const transcript = await stopRecording();
    if (!transcript) return;
    const score = scorePronunciation(SPEAK_PROMPT.gujarati, transcript);
    setScoreState({
      transcript,
      score,
      correct: isPronunciationCorrect(SPEAK_PROMPT.gujarati, transcript),
      almost: isPronunciationAlmost(SPEAK_PROMPT.gujarati, transcript),
    });
  }, [stopRecording]);

  const statusLine =
    sttError ||
    ttsError ||
    (isTranscribing
      ? 'Transcribing with Gemini…'
      : isRecording || sttStatus === 'recording'
        ? 'Listening… release when done'
        : SPEAK_PROMPT.scoreHint);

  return (
    <Screen>
      <AppHeader title="Speaking Practice" greeting="Listen, then speak aloud" />

      <View style={styles.promptCard}>
        <View style={styles.promptTop}>
          <Mascot size="sm" variant="face" animated={false} />
          <Text style={Typography.label}>TRY THIS PHRASE</Text>
        </View>

        <Text style={styles.gujarati}>{SPEAK_PROMPT.gujarati}</Text>
        <Text style={styles.roman}>{SPEAK_PROMPT.romanization}</Text>
        <Text style={styles.meaning}>{SPEAK_PROMPT.meaning}</Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Listen to phrase"
          onPress={speakGujarati}
          style={({ pressed }) => [
            styles.listenBtn,
            pressed && styles.pressed,
          ]}>
          <Icon ios="speaker.wave.2.fill" android="volume_up" size={22} color={Colors.accent} />
          <Text style={styles.listenLabel}>Listen</Text>
        </Pressable>
      </View>

      <View style={styles.controls}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Hold to speak"
          onPressIn={handleMicPressIn}
          onPressOut={() => {
            void handleMicPressOut();
          }}
          disabled={ttsBusy || isTranscribing}
          style={({ pressed }) => [
            styles.micBtn,
            (pressed || isRecording) && styles.micPressed,
            (ttsBusy || isTranscribing) && styles.micDisabled,
          ]}>
          <Icon ios="mic.fill" android="mic" size={36} color={Colors.accentDeep} />
          <Text style={styles.micLabel}>
            {isTranscribing ? 'Scoring…' : isRecording ? 'Recording…' : 'Hold to Speak'}
          </Text>
        </Pressable>
        <Text style={styles.scoreHint}>{statusLine}</Text>
      </View>

      {scoreState ? (
        <View
          style={[
            styles.resultCard,
            scoreState.correct
              ? styles.resultCorrect
              : scoreState.almost
                ? styles.resultAlmost
                : styles.resultMiss,
          ]}>
          <Text style={styles.resultLabel}>
            {scoreState.correct
              ? 'Nice pronunciation'
              : scoreState.almost
                ? 'Almost — try again'
                : 'Keep practising'}
          </Text>
          <Text style={styles.resultTranscript}>Heard: {scoreState.transcript}</Text>
          <Text style={styles.resultScore}>
            Match {Math.round(scoreState.score * 100)}%
          </Text>
        </View>
      ) : null}

      <View style={styles.tipCard}>
        <Text style={styles.tipLabel}>PRONUNCIATION TIP</Text>
        <Text style={styles.tip}>{SPEAK_PROMPT.tip}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  promptCard: {
    backgroundColor: Colors.card,
    borderRadius: Radii.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xxl,
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xxl,
    ...Shadows.card,
  },
  promptTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  gujarati: {
    ...Typography.gujaratiLg,
    textAlign: 'center',
  },
  roman: {
    ...Typography.subtitle,
    color: Colors.text,
    fontSize: 20,
  },
  meaning: {
    ...Typography.body,
    textAlign: 'center',
    fontSize: 16,
    marginBottom: Spacing.md,
  },
  listenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    minHeight: TouchTarget,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.full,
    backgroundColor: Colors.accentSoft,
    borderWidth: 1,
    borderColor: '#FFCC80',
  },
  listenLabel: {
    ...Typography.subtitle,
    color: Colors.accent,
    fontSize: 15,
  },
  pressed: {
    opacity: 0.88,
  },
  controls: {
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  micBtn: {
    width: 148,
    height: 148,
    borderRadius: 74,
    backgroundColor: Colors.kesar,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    ...Shadows.soft,
  },
  micPressed: {
    backgroundColor: Colors.kesarDeep,
    transform: [{ scale: 0.97 }],
  },
  micDisabled: {
    opacity: 0.55,
  },
  micLabel: {
    ...Typography.caption,
    color: Colors.accentDeep,
    fontWeight: '700',
    fontSize: 13,
  },
  scoreHint: {
    ...Typography.caption,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: Spacing.lg,
  },
  resultCard: {
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    gap: Spacing.xs,
    marginBottom: Spacing.lg,
    borderWidth: 1,
  },
  resultCorrect: {
    backgroundColor: Colors.successSoft,
    borderColor: Colors.success,
  },
  resultAlmost: {
    backgroundColor: Colors.accentSoft,
    borderColor: Colors.amber,
  },
  resultMiss: {
    backgroundColor: Colors.errorSoft,
    borderColor: Colors.error,
  },
  resultLabel: {
    ...Typography.subtitle,
    fontSize: 16,
  },
  resultTranscript: {
    ...Typography.body,
    color: Colors.text,
  },
  resultScore: {
    ...Typography.label,
    color: Colors.textSecondary,
  },
  tipCard: {
    backgroundColor: Colors.bg2,
    borderRadius: Radii.xl,
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  tipLabel: {
    ...Typography.label,
    color: Colors.kesarDeep,
  },
  tip: {
    ...Typography.body,
    color: Colors.text,
  },
});
