import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/PrimaryButton';
import { QuizProgress } from '@/components/quiz/QuizProgress';
import { QuizFeedback } from '@/components/quiz/QuizFeedback';
import { TheoryQuestionRenderer } from '@/components/quiz/MultipleChoiceQuestion';
import { FillBlankRenderer } from '@/components/quiz/FillBlankQuestion';
import { MatchPairsRenderer } from '@/components/quiz/MatchPairsQuestion';
import { SentenceOrderRenderer } from '@/components/quiz/SentenceOrderQuestion';
import { LessonCompleteView } from '@/components/quiz/LessonComplete';
import { SKILL_LABELS, type SkillKey } from '@/data/adaptiveEngine';
import {
  type AnswerResult,
  type LevelSessionState,
  type PracticeMode,
  QUESTIONS_PER_SESSION,
  advanceToNextQuestion,
  checkQuestionAnswer,
  createCareerSession,
  createLevelSession,
  createPracticeSession,
  pickQuestionWithGemmaFallback,
  submitAnswer,
} from '@/data/quizEngine';
import type { GovernmentTrackId } from '@/data/governmentJobs';
import {
  createLevelStateForSession,
  finishLevelSession,
  getCurrentLevel,
  getWeakestSkill,
  type LevelCompletionResult,
  recordQuestionResult,
} from '@/data/progressStore';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';

type LevelConfig = { kind: 'level'; level: number };
type PracticeConfig = { kind: 'practice'; mode: PracticeMode };
type CareerConfig = { kind: 'career'; track: GovernmentTrackId };
export type QuizRunnerConfig = LevelConfig | PracticeConfig | CareerConfig;

type Props = {
  config: QuizRunnerConfig;
};

export function QuizRunner({ config }: Props) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [session, setSession] = useState<LevelSessionState | null>(null);
  const [completion, setCompletion] = useState<LevelCompletionResult | null>(null);

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [sentenceWords, setSentenceWords] = useState<string[]>([]);
  const [lastResult, setLastResult] = useState<AnswerResult | null>(null);
  const [pairsDone, setPairsDone] = useState(false);

  useEffect(() => {
    if (config.kind === 'level') {
      const levelState = createLevelStateForSession(config.level);
      setSession(createLevelSession(levelState));
      return;
    }

    const level = getCurrentLevel();
    const levelState = createLevelStateForSession(level);

    if (config.kind === 'career') {
      setSession(createCareerSession(levelState, config.track));
      return;
    }

    const focus = getWeakestSkill();
    setSession(createPracticeSession(levelState, config.mode, focus));
    // Intentionally key off primitives so parent inline objects don't remount the session.
  }, [
    config.kind,
    config.kind === 'level' ? config.level : config.kind === 'career' ? config.track : config.mode,
  ]);

  const currentQuestion = session?.currentQuestion ?? null;
  const questionTarget = session?.questionTarget ?? QUESTIONS_PER_SESSION;

  const resetAnswerState = useCallback(() => {
    setSelectedIndex(null);
    setSelectedAnswer(null);
    setSentenceWords([]);
    setLastResult(null);
    setPairsDone(false);
  }, []);

  const hasAnswer = useMemo(() => {
    if (!currentQuestion) return false;
    switch (currentQuestion.type) {
      case 'theory':
      case 'blanks':
      case 'listen_choice':
      case 'odd_one_out':
        return selectedAnswer !== null;
      case 'spot_error':
        return false;
      case 'sentence':
        return sentenceWords.length === currentQuestion.correctOrder.length;
      case 'translation':
        return pairsDone;
    }
  }, [currentQuestion, selectedAnswer, sentenceWords, pairsDone]);

  const leave = useCallback(() => {
    if (router.canGoBack()) router.back();
    else if (config.kind === 'career') router.replace('/government-jobs');
    else router.replace(config.kind === 'practice' ? '/(tabs)/practice' : '/(tabs)');
  }, [router, config.kind]);

  const handleClose = useCallback(() => {
    if (session?.phase === 'complete') {
      leave();
      return;
    }
    Alert.alert(
      'Leave lesson?',
      'Progress in this session will be lost. Your XP so far is saved.',
      [
        { text: 'Keep learning', style: 'cancel' },
        { text: 'Leave', style: 'destructive', onPress: leave },
      ]
    );
  }, [session?.phase, leave]);

  const applyResult = useCallback((result: AnswerResult, type: SkillKey) => {
    recordQuestionResult(result.correct);
    setLastResult(result);
    setSession((s) => (s ? submitAnswer(s, result, type) : s));
  }, []);

  const handleCheck = useCallback(() => {
    if (!session || !currentQuestion) return;

    switch (currentQuestion.type) {
      case 'theory':
      case 'listen_choice':
      case 'odd_one_out':
        applyResult(
          checkQuestionAnswer(currentQuestion, {
            kind: 'option',
            value: selectedAnswer ?? '',
          }),
          'theory'
        );
        break;
      case 'blanks':
        applyResult(
          checkQuestionAnswer(currentQuestion, {
            kind: 'option',
            value: selectedAnswer ?? '',
          }),
          'blanks'
        );
        break;
      case 'spot_error':
        break;
      case 'sentence':
        applyResult(
          checkQuestionAnswer(currentQuestion, {
            kind: 'words',
            value: sentenceWords,
          }),
          'sentence'
        );
        break;
      case 'translation':
        applyResult(
          checkQuestionAnswer(currentQuestion, {
            kind: 'pairs-complete',
            allCorrect: true,
          }),
          'translation'
        );
        break;
    }
  }, [session, currentQuestion, selectedAnswer, sentenceWords, applyResult]);

  const handlePairsComplete = useCallback(() => {
    setPairsDone(true);
    if (!session || !currentQuestion || currentQuestion.type !== 'translation') return;
    if (session.phase !== 'answering') return;
    applyResult(
      checkQuestionAnswer(currentQuestion, {
        kind: 'pairs-complete',
        allCorrect: true,
      }),
      'translation'
    );
  }, [session, currentQuestion, applyResult]);

  const handleContinue = useCallback(() => {
    if (!session) return;

    resetAnswerState();

    if (session.levelState.questionsAnsweredThisLevel >= questionTarget) {
      const result = finishLevelSession(session.levelState, session.totalXP, {
        practice: session.practiceMode != null || session.careerTrack != null,
      });
      setCompletion(result);
      setSession({ ...session, phase: 'complete', currentQuestion: null });
      return;
    }

    const next = advanceToNextQuestion(session);
    setSession(next);

    if (!next.practiceMode && !next.careerTrack && next.currentQuestion?.type === 'theory') {
      void pickQuestionWithGemmaFallback(next.level, 'theory', next.askedIds).then(
        (gemmaQ) => {
          if (!gemmaQ) return;
          setSession((curr) =>
            curr && curr.phase === 'answering' && curr.level === next.level
              ? { ...curr, currentQuestion: gemmaQ }
              : curr
          );
        }
      );
    }
  }, [session, resetAnswerState, questionTarget]);

  const handleSentenceWordTap = useCallback((word: string, fromSelected: boolean) => {
    if (fromSelected) {
      setSentenceWords((prev) => {
        const idx = prev.indexOf(word);
        if (idx >= 0) {
          const next = [...prev];
          next.splice(idx, 1);
          return next;
        }
        return prev;
      });
    } else {
      setSentenceWords((prev) => [...prev, word]);
    }
  }, []);

  if (!session) return null;

  if (session.phase === 'complete' && completion) {
    return (
      <LessonCompleteView
        session={session}
        completion={completion}
        onContinue={leave}
        insets={insets}
      />
    );
  }

  const isFeedback = session.phase === 'feedback';

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}>
      <View
        style={[
          styles.container,
          {
            paddingTop: insets.top + Spacing.sm,
            paddingBottom: Math.max(insets.bottom, Spacing.sm) + Spacing.sm,
          },
        ]}>
        <View style={styles.header}>
          <QuizProgress
            current={session.answers.length + (isFeedback ? 1 : 0)}
            total={questionTarget}
            onClose={handleClose}
          />
        </View>

        {session.isAdaptivePractice || session.rescueMessage ? (
          <View style={styles.adaptiveBanner}>
            <Text style={styles.adaptiveLabel}>
              {session.careerTrack
                ? 'Career'
                : session.practiceMode
                  ? 'Practice'
                  : 'Adaptive'}
            </Text>
            <Text style={styles.adaptiveText}>
              {session.rescueMessage ?? "Let's practice this a little more."}
            </Text>
          </View>
        ) : null}

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {currentQuestion?.type === 'theory' ? (
            <TheoryQuestionRenderer
              question={currentQuestion}
              selectedIndex={
                selectedAnswer != null
                  ? currentQuestion.options.indexOf(selectedAnswer)
                  : selectedIndex
              }
              revealed={isFeedback}
              onSelect={(answer) => {
                setSelectedAnswer(answer);
                setSelectedIndex(currentQuestion.options.indexOf(answer));
              }}
            />
          ) : null}

          {currentQuestion?.type === 'blanks' ? (
            <FillBlankRenderer
              question={currentQuestion}
              selectedIndex={selectedIndex}
              revealed={isFeedback}
              onSelect={(answer) => {
                setSelectedAnswer(answer);
                const opts = [currentQuestion.answer, ...currentQuestion.hints];
                const seed = currentQuestion.id
                  .split('')
                  .reduce((acc, c) => acc + c.charCodeAt(0), 0);
                const shuffled = [...opts].sort((a, b) => {
                  const ha = (a.charCodeAt(0) * 31 + seed) % 100;
                  const hb = (b.charCodeAt(0) * 31 + seed) % 100;
                  return ha - hb;
                });
                setSelectedIndex(shuffled.indexOf(answer));
              }}
            />
          ) : null}

          {currentQuestion?.type === 'sentence' ? (
            <SentenceOrderRenderer
              question={currentQuestion}
              selectedWords={sentenceWords}
              revealed={isFeedback}
              onTapWord={handleSentenceWordTap}
            />
          ) : null}

          {currentQuestion?.type === 'translation' ? (
            <MatchPairsRenderer
              question={currentQuestion}
              revealed={isFeedback}
              onComplete={handlePairsComplete}
            />
          ) : null}

          {isFeedback && lastResult ? (
            <View style={styles.feedbackWrap}>
              <QuizFeedback result={lastResult} />
              {currentQuestion ? (
                <Text style={styles.skillHint}>
                  Skill:{' '}
                  {SKILL_LABELS[currentQuestion.type as SkillKey] ?? currentQuestion.type}
                </Text>
              ) : null}
            </View>
          ) : null}
        </ScrollView>

        <View style={styles.bottomCta}>
          {isFeedback ? (
            <PrimaryButton label="Continue" onPress={handleContinue} />
          ) : currentQuestion?.type === 'translation' ? (
            <Text style={styles.matchHint}>Match all pairs to continue</Text>
          ) : (
            <PrimaryButton label="Check" onPress={handleCheck} disabled={!hasAnswer} />
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
    paddingHorizontal: Spacing.lg,
  },
  header: { marginBottom: Spacing.sm },
  adaptiveBanner: {
    backgroundColor: Colors.accentSoft,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.accent,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.md,
    gap: 2,
  },
  adaptiveLabel: {
    ...Typography.label,
    color: Colors.accent,
  },
  adaptiveText: {
    ...Typography.caption,
    color: Colors.burnt,
    fontWeight: '600',
  },
  scrollContent: {
    paddingBottom: Spacing.xxl,
    flexGrow: 1,
  },
  feedbackWrap: {
    marginTop: Spacing.xxl,
    gap: Spacing.sm,
  },
  skillHint: {
    ...Typography.caption,
    textAlign: 'center',
  },
  bottomCta: { paddingVertical: Spacing.md },
  matchHint: {
    ...Typography.caption,
    textAlign: 'center',
    paddingVertical: Spacing.md,
  },
});

