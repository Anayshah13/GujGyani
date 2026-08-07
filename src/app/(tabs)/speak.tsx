import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Speech from 'expo-speech';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

import { AppHeader } from '@/components/AppHeader';
import { Icon } from '@/components/Icon';
import { LessonPath } from '@/components/LessonPath';
import { Mascot } from '@/components/Mascot';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import {
  getCompletedSpeakPhrases,
  markSpeakPhraseComplete,
  subscribeMastery,
} from '@/course/masteryStore';
import {
  SPEAK_PATH,
  SPEAK_SCORE_HINT,
  getAllSpeakPhrases,
  getNextSpeakPhrase,
  getSpeakPhraseById,
  getSpeakPhraseStatus,
  type SpeakPhrase,
} from '@/data/speakingPath';
import {
  isPronunciationAlmost,
  isPronunciationCorrect,
  scorePronunciation,
} from '@/data/speech';
import { useStt } from '@/hooks/useStt';
import { Colors, Fonts, Radii, Shadows, Spacing, TouchTarget, Typography } from '@/constants/theme';

type ScoreState = {
  transcript: string;
  score: number;
  correct: boolean;
  almost: boolean;
};

function PhrasePractice({
  phrase,
  onBack,
  onNext,
}: {
  phrase: SpeakPhrase;
  onBack: () => void;
  onNext: (() => void) | null;
}) {
  const {
    startRecording,
    stopRecording,
    status: sttStatus,
    error: sttError,
    isRecording,
    isTranscribing,
  } = useStt({ mode: 'gujarati', lang: 'gu' });
  const [scoreState, setScoreState] = useState<ScoreState | null>(null);

  const speakGujarati = useCallback(() => {
    Speech.speak(phrase.gujarati, { language: 'gu-IN' });
  }, [phrase.gujarati]);

  const handleMicPressIn = useCallback(() => {
    setScoreState(null);
    void startRecording();
  }, [startRecording]);

  const handleMicPressOut = useCallback(async () => {
    const transcript = await stopRecording();
    if (!transcript) return;
    const score = scorePronunciation(phrase.gujarati, transcript);
    const correct = isPronunciationCorrect(phrase.gujarati, transcript);
    const almost = isPronunciationAlmost(phrase.gujarati, transcript);
    setScoreState({ transcript, score, correct, almost });
    if (correct) {
      markSpeakPhraseComplete(phrase.id);
    }
  }, [phrase.gujarati, phrase.id, stopRecording]);

  const statusLine =
    sttError ||
    (isTranscribing
      ? 'Transcribing…'
      : isRecording || sttStatus === 'recording'
        ? 'Listening… release when done'
        : SPEAK_SCORE_HINT);

  return (
    <Screen>
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel="Back to speaking path"
        hitSlop={8}
        style={styles.backRow}>
        <Icon ios="chevron.left" android="arrow_back" size={20} color={Colors.accent} />
        <Text style={styles.backText}>Speaking path</Text>
      </Pressable>

      <AppHeader title={phrase.title} greeting="Listen, then speak aloud" />

      <View style={styles.promptCard}>
        <View style={styles.promptTop}>
          <Mascot size="md" variant="speak" animated={false} />
          <Text style={Typography.label}>TRY THIS PHRASE</Text>
        </View>

        <Text style={styles.gujarati}>{phrase.gujarati}</Text>
        <Text style={styles.roman}>{phrase.romanization}</Text>
        <Text style={styles.meaning}>{phrase.meaning}</Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Listen to phrase"
          onPress={speakGujarati}
          style={({ pressed }) => [styles.listenBtn, pressed && styles.pressed]}>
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
          disabled={isTranscribing}
          style={({ pressed }) => [
            styles.micBtn,
            (pressed || isRecording) && styles.micPressed,
            isTranscribing && styles.micDisabled,
          ]}>
          <Icon ios="mic.fill" android="mic" size={36} color={Colors.white} />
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
          <Text style={styles.resultScore}>Match {Math.round(scoreState.score * 100)}%</Text>
        </View>
      ) : null}

      {scoreState?.correct && onNext ? (
        <PrimaryButton label="Next phrase" onPress={onNext} style={styles.nextCta} />
      ) : scoreState?.correct ? (
        <PrimaryButton label="Back to path" onPress={onBack} style={styles.nextCta} />
      ) : null}

      <View style={styles.tipCard}>
        <Text style={styles.tipLabel}>PRONUNCIATION TIP</Text>
        <Text style={styles.tip}>{phrase.tip}</Text>
      </View>
    </Screen>
  );
}

export default function SpeakScreen() {
  const [, forceUpdate] = useState(0);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    return subscribeMastery(() => forceUpdate((n) => n + 1));
  }, []);

  const completed = getCompletedSpeakPhrases();
  const allPhrases = getAllSpeakPhrases();
  const nextPhrase = getNextSpeakPhrase(completed);
  const completedCount = completed.size;
  const totalCount = allPhrases.length;

  const activePhrase = activeId ? getSpeakPhraseById(activeId) : null;

  const openPhrase = useCallback((id: string) => {
    setActiveId(id);
  }, []);

  const handleNext = useCallback(() => {
    const fresh = getCompletedSpeakPhrases();
    const next = getNextSpeakPhrase(fresh);
    if (next) setActiveId(next.id);
    else setActiveId(null);
  }, []);

  if (activePhrase) {
    const freshCompleted = getCompletedSpeakPhrases();
    const hasNext = Boolean(getNextSpeakPhrase(freshCompleted));
    return (
      <PhrasePractice
        key={activePhrase.id}
        phrase={activePhrase}
        onBack={() => setActiveId(null)}
        onNext={hasNext ? handleNext : null}
      />
    );
  }

  return (
    <Screen>
      <Animated.View entering={FadeInDown.duration(400)}>
        <AppHeader title="Speaking path" greeting="Build confidence phrase by phrase" />
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(80).duration(420)} style={styles.summaryCard}>
        <View style={styles.summaryTop}>
          <View style={styles.summaryCopy}>
            <Text style={styles.bandLabel}>Speak · Gujarati</Text>
            <Text style={styles.summaryTitle} numberOfLines={2}>
              {nextPhrase
                ? `Up next — ${nextPhrase.title}`
                : 'Path complete — revisit any phrase'}
            </Text>
            <Text style={styles.summaryMeta}>
              {completedCount} / {totalCount} phrases cleared
            </Text>
          </View>
          <Mascot size="md" variant="speak" animated={false} />
        </View>
        <ProgressBar
          progress={totalCount === 0 ? 0 : completedCount / totalCount}
          label={`${completedCount} spoken · ${totalCount - completedCount} remaining`}
          showPercent
        />
        {nextPhrase ? (
          <PrimaryButton
            label={`Continue · ${nextPhrase.gujarati}`}
            onPress={() => openPhrase(nextPhrase.id)}
            style={styles.continueCta}
          />
        ) : null}
      </Animated.View>

      {SPEAK_PATH.map((stage, stageIndex) => {
        const stageDone = stage.phrases.filter((p) => completed.has(p.id)).length;
        const stageTotal = stage.phrases.length;
        const stagePct = stageTotal === 0 ? 0 : Math.round((stageDone / stageTotal) * 100);

        return (
          <Animated.View
            key={stage.id}
            entering={FadeInUp.delay(160 + stageIndex * 70).duration(420)}
            style={styles.stageSection}>
            <View style={styles.stageBanner}>
              <View style={styles.stageBannerAccent} />
              <View style={styles.sectionCopy}>
                <Text style={styles.stageEyebrow}>Speak · Stage {stageIndex + 1}</Text>
                <Text style={styles.stageTitle}>{stage.title}</Text>
                <Text style={styles.stageDesc}>{stage.subtitle}</Text>
                <ProgressBar
                  progress={stagePct / 100}
                  label={`${stageDone}/${stageTotal} phrases · ${stagePct}%`}
                  showPercent
                  height={8}
                  style={styles.stageBar}
                />
              </View>
            </View>

            <View style={styles.pathPanel}>
              <LessonPath
                items={stage.phrases.map((phrase) => {
                  const status = getSpeakPhraseStatus(phrase.id, completed, nextPhrase?.id);
                  const globalIndex = allPhrases.findIndex((p) => p.id === phrase.id);
                  return {
                    id: phrase.id,
                    level: globalIndex + 1,
                    title: phrase.title,
                    gujarati: phrase.gujarati,
                    status,
                    onPress: () => {
                      if (status !== 'locked') openPhrase(phrase.id);
                    },
                  };
                })}
              />
            </View>
          </Animated.View>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: Spacing.sm,
    minHeight: TouchTarget - 8,
    alignSelf: 'flex-start',
  },
  backText: {
    ...Typography.subtitle,
    color: Colors.accent,
    fontSize: 15,
  },
  summaryCard: {
    backgroundColor: Colors.card,
    borderRadius: Radii.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    gap: Spacing.lg,
    marginBottom: Spacing.xl,
    ...Shadows.card,
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  summaryCopy: {
    flex: 1,
    gap: 4,
  },
  bandLabel: {
    ...Typography.label,
    color: Colors.accent,
  },
  summaryTitle: {
    fontFamily: Fonts.display,
    fontSize: 20,
    letterSpacing: -0.3,
    color: Colors.text,
  },
  summaryMeta: {
    ...Typography.caption,
  },
  continueCta: {
    marginTop: Spacing.xs,
  },
  stageSection: {
    marginBottom: Spacing.xxl,
    gap: Spacing.md,
  },
  stageBanner: {
    flexDirection: 'row',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: Radii.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    ...Shadows.card,
  },
  stageBannerAccent: {
    width: 5,
    borderRadius: Radii.full,
    backgroundColor: Colors.tealMid,
  },
  sectionCopy: {
    flex: 1,
    gap: Spacing.sm,
    minWidth: 0,
  },
  stageEyebrow: {
    ...Typography.label,
    color: Colors.tealMid,
    letterSpacing: 1.1,
  },
  stageTitle: {
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: -0.35,
    color: Colors.tealDeep,
  },
  stageDesc: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginTop: -2,
  },
  stageBar: {
    marginTop: Spacing.xs,
  },
  pathPanel: {
    backgroundColor: Colors.bgSoft,
    borderRadius: Radii.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xs,
    overflow: 'hidden',
  },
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
    fontFamily: Fonts.title,
    color: Colors.text,
    fontSize: 20,
    letterSpacing: -0.2,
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
    fontFamily: Fonts.subtitle,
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
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    ...Shadows.soft,
  },
  micPressed: {
    backgroundColor: Colors.accentDeep,
    transform: [{ scale: 0.97 }],
  },
  micDisabled: {
    opacity: 0.55,
  },
  micLabel: {
    fontFamily: Fonts.bodySemi,
    color: Colors.white,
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
    fontFamily: Fonts.title,
    fontSize: 16,
    color: Colors.text,
  },
  resultTranscript: {
    ...Typography.body,
    color: Colors.text,
  },
  resultScore: {
    ...Typography.label,
    color: Colors.textSecondary,
  },
  nextCta: {
    marginBottom: Spacing.lg,
  },
  tipCard: {
    backgroundColor: Colors.bg2,
    borderRadius: Radii.xl,
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  tipLabel: {
    ...Typography.label,
    color: Colors.tealMid,
  },
  tip: {
    ...Typography.body,
    color: Colors.text,
  },
});
