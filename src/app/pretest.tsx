import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/PrimaryButton';
import { TheoryQuestionRenderer } from '@/components/quiz/MultipleChoiceQuestion';
import { QuizProgress } from '@/components/quiz/QuizProgress';
import { Mascot } from '@/components/Mascot';
import { calculatePretestLevel, getBand } from '@/data/adaptiveEngine';
import { getLevelMeta } from '@/data/course';
import { easyPretest, hardPretest, mediumPretest } from '@/data/pretest';
import { completePretest, skipPretest } from '@/data/progressStore';
import type { TheoryQuestion } from '@/data/types';
import { useLayout } from '@/hooks/useLayout';
import { playComplete, playCorrect, playIncorrect } from '@/services/audio/sfx';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';

type Phase = 'intro' | 'quiz' | 'result';
type Mode = 'easy' | 'medium' | 'hard';

const MODE_COPY: Record<
  Mode,
  { title: string; range: string; description: string }
> = {
  easy: {
    title: 'Easy',
    range: 'Levels 1–10',
    description: 'Just starting out with Gujarati',
  },
  medium: {
    title: 'Medium',
    range: 'Levels 10–20',
    description: 'I know some basics',
  },
  hard: {
    title: 'Hard',
    range: 'Levels 20–30',
    description: 'I can handle tougher questions',
  },
};

function questionsForMode(mode: Mode): TheoryQuestion[] {
  if (mode === 'easy') return easyPretest;
  if (mode === 'medium') return mediumPretest;
  return hardPretest;
}

export default function PretestScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { screenPad, isCompact } = useLayout();

  const [phase, setPhase] = useState<Phase>('intro');
  const [mode, setMode] = useState<Mode | null>(null);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [placedLevel, setPlacedLevel] = useState(1);

  const questions = useMemo(() => (mode ? questionsForMode(mode) : []), [mode]);
  const current = questions[index];

  const placementMessage = useMemo(() => {
    if (placedLevel <= 5) return 'We will start from the foundations together.';
    if (placedLevel <= 15) return 'You already know the basics. We will start you here.';
    if (placedLevel <= 25) return 'Solid foundation — jumping into intermediate territory.';
    return 'Strong placement — advanced material ahead.';
  }, [placedLevel]);

  const handleSkip = useCallback(() => {
    skipPretest();
    router.replace('/(tabs)');
  }, [router]);

  const handleStartMode = useCallback((m: Mode) => {
    setMode(m);
    setIndex(0);
    setScore(0);
    setSelectedAnswer(null);
    setPhase('quiz');
  }, []);

  const handleCheck = useCallback(() => {
    if (!current || !mode || selectedAnswer == null) return;
    const correct = selectedAnswer === current.answer;
    void (correct ? playCorrect() : playIncorrect());
    const nextScore = score + (correct ? 1 : 0);

    if (index + 1 >= questions.length) {
      const level = calculatePretestLevel(mode, nextScore);
      setScore(nextScore);
      setPlacedLevel(level);
      completePretest(mode, level);
      void playComplete();
      setPhase('result');
    } else {
      setScore(nextScore);
      setIndex((i) => i + 1);
      setSelectedAnswer(null);
    }
  }, [current, mode, selectedAnswer, score, index, questions.length]);

  const handleStartLearning = useCallback(() => {
    router.replace('/(tabs)');
  }, [router]);

  if (phase === 'intro') {
    return (
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: insets.top + Spacing.xl,
            paddingBottom: insets.bottom + Spacing.xl,
            paddingHorizontal: screenPad,
            flexGrow: 1,
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <Text style={styles.eyebrow}>Quick Placement Test</Text>
        <Text style={[styles.title, isCompact && styles.titleCompact]}>Welcome to GujGyani</Text>
        <Text style={styles.body}>
          We will find the right starting point for your Gujarati.
        </Text>

        <View style={styles.modes}>
          {(Object.keys(MODE_COPY) as Mode[]).map((m) => (
            <Pressable
              key={m}
              onPress={() => handleStartMode(m)}
              style={({ pressed }) => [styles.modeCard, pressed && styles.pressed]}>
              <Text style={styles.modeTitle}>{MODE_COPY[m].title}</Text>
              <Text style={styles.modeRange}>{MODE_COPY[m].range}</Text>
              <Text style={styles.modeDesc}>{MODE_COPY[m].description}</Text>
            </Pressable>
          ))}
        </View>

        <Pressable onPress={handleSkip} style={styles.skipBtn} hitSlop={8}>
          <Text style={styles.skipText}>Skip — start at Level 1</Text>
        </Pressable>
      </ScrollView>
    );
  }

  if (phase === 'result') {
    const band = getBand(placedLevel);
    const meta = getLevelMeta(placedLevel);
    return (
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[
          styles.container,
          styles.resultContainer,
          {
            paddingTop: insets.top + Spacing.xxl,
            paddingBottom: insets.bottom + Spacing.xl,
            paddingHorizontal: screenPad,
            flexGrow: 1,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <Mascot size={isCompact ? 'lg' : 'hero'} variant="hero" />
        <Text style={styles.eyebrow}>Your starting level</Text>
        <Text style={[styles.resultLevel, isCompact && styles.resultLevelCompact]}>
          Level {placedLevel}
        </Text>
        <Text style={styles.resultBand}>
          {band.label}
          {meta ? ` · ${meta.title}` : ''}
        </Text>
        <Text style={styles.body}>{placementMessage}</Text>
        <Text style={styles.scoreMeta}>
          {score} / {questions.length} correct ({mode})
        </Text>
        <PrimaryButton label="Start Learning" onPress={handleStartLearning} style={styles.resultCta} />
      </ScrollView>
    );
  }

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + Spacing.sm,
          paddingBottom: Math.max(insets.bottom, Spacing.sm) + Spacing.sm,
          paddingHorizontal: screenPad,
        },
      ]}>
      <QuizProgress
        current={index + 1}
        total={questions.length}
        onClose={handleSkip}
      />

      <ScrollView
        style={styles.quizBody}
        contentContainerStyle={styles.quizScroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        {current ? (
          <TheoryQuestionRenderer
            question={current}
            selectedIndex={
              selectedAnswer != null ? current.options.indexOf(selectedAnswer) : null
            }
            revealed={false}
            onSelect={setSelectedAnswer}
          />
        ) : null}
      </ScrollView>

      <PrimaryButton
        label={index + 1 >= questions.length ? 'See Results' : 'Next'}
        onPress={handleCheck}
        disabled={selectedAnswer == null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  resultContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.md,
  },
  eyebrow: {
    ...Typography.label,
    color: Colors.accent,
    marginBottom: Spacing.sm,
  },
  title: {
    ...Typography.hero,
    marginBottom: Spacing.sm,
  },
  titleCompact: {
    fontSize: 24,
  },
  body: {
    ...Typography.body,
    marginBottom: Spacing.xl,
    textAlign: 'center',
  },
  modes: {
    gap: Spacing.md,
    width: '100%',
  },
  modeCard: {
    backgroundColor: Colors.card,
    borderRadius: Radii.xl,
    borderWidth: 1.5,
    borderColor: Colors.border,
    padding: Spacing.xl,
    gap: 4,
    ...Shadows.card,
  },
  pressed: {
    opacity: 0.92,
    borderColor: Colors.accent,
  },
  modeTitle: {
    ...Typography.subtitle,
    color: Colors.burnt,
  },
  modeRange: {
    ...Typography.label,
    color: Colors.accent,
  },
  modeDesc: {
    ...Typography.body,
  },
  skipBtn: {
    marginTop: Spacing.xxl,
    alignItems: 'center',
    padding: Spacing.md,
    minHeight: 44,
    justifyContent: 'center',
  },
  skipText: {
    ...Typography.body,
    fontWeight: '700',
    color: Colors.muted,
  },
  quizBody: {
    flex: 1,
    marginTop: Spacing.lg,
  },
  quizScroll: {
    paddingBottom: Spacing.lg,
    flexGrow: 1,
  },
  resultLevel: {
    ...Typography.hero,
    fontSize: 48,
    color: Colors.accent,
  },
  resultLevelCompact: {
    fontSize: 36,
  },
  resultBand: {
    ...Typography.subtitle,
    color: Colors.burnt,
    textAlign: 'center',
  },
  scoreMeta: {
    ...Typography.caption,
    marginBottom: Spacing.xl,
  },
  resultCta: {
    alignSelf: 'stretch',
    width: '100%',
  },
});
