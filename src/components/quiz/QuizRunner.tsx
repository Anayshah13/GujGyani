import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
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
import { PronunciationRenderer } from '@/components/quiz/PronunciationQuestion';
import { LessonCompleteView } from '@/components/quiz/LessonComplete';
import { SKILL_LABELS, type SkillKey } from '@/data/adaptiveEngine';
import {
  type AnswerResult,
  type LevelSessionState,
  type PracticeMode,
  QUESTIONS_PER_SESSION,
  advanceToNextQuestion,
  checkQuestionAnswer,
  createLevelSession,
  createPracticeSession,
  submitAnswer,
} from '@/data/quizEngine';
import {
  createLevelStateForSession,
  finishLevelSession,
  getCurrentLevel,
  getHearts,
  getWeakestSkill,
  hasHearts,
  refillHeartsWithGems,
  type LevelCompletionResult,
  recordQuestionResult,
  subscribe,
} from '@/data/progressStore';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';

type LevelConfig = { kind: 'level'; level: number };
type PracticeConfig = { kind: 'practice'; mode: PracticeMode };
export type QuizRunnerConfig = LevelConfig | PracticeConfig;

type Props = {
  config: QuizRunnerConfig;
};

export function QuizRunner({ config }: Props) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [session, setSession] = useState<LevelSessionState | null>(null);
  const [completion, setCompletion] = useState<LevelCompletionResult | null>(null);
  const [hearts, setHearts] = useState(getHearts);
  const [outOfHearts, setOutOfHearts] = useState(false);

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [pronunciationInput, setPronunciationInput] = useState('');
  const [sentenceWords, setSentenceWords] = useState<string[]>([]);
  const [lastResult, setLastResult] = useState<AnswerResult | null>(null);
  const [pairsDone, setPairsDone] = useState(false);
  const [pronunciationRetries, setPronunciationRetries] = useState(0);

  useEffect(() => subscribe(() => setHearts(getHearts())), []);

  useEffect(() => {
    if (!hasHearts()) {
      setOutOfHearts(true);
      setSession(null);
      return;
    }

    if (config.kind === 'level') {
      const levelState = createLevelStateForSession(config.level);
      setSession(createLevelSession(levelState));
      return;
    }

    const level = getCurrentLevel();
    const levelState = createLevelStateForSession(level);
    const focus = getWeakestSkill();
    setSession(createPracticeSession(levelState, config.mode, focus));
    // Intentionally key off primitives so parent inline objects don't remount the session.
  }, [config.kind, config.kind === 'level' ? config.level : config.mode]);

  const currentQuestion = session?.currentQuestion ?? null;
  const questionTarget = session?.questionTarget ?? QUESTIONS_PER_SESSION;

  const resetAnswerState = useCallback(() => {
    setSelectedIndex(null);
    setSelectedAnswer(null);
    setPronunciationInput('');
    setSentenceWords([]);
    setLastResult(null);
    setPairsDone(false);
    setPronunciationRetries(0);
  }, []);

  const hasAnswer = useMemo(() => {
    if (!currentQuestion) return false;
    switch (currentQuestion.type) {
      case 'theory':
      case 'blanks':
        return selectedAnswer !== null;
      case 'sentence':
        return sentenceWords.length === currentQuestion.correctOrder.length;
      case 'pronunciation':
        return pronunciationInput.trim().length > 0;
      case 'translation':
        return pairsDone;
    }
  }, [currentQuestion, selectedAnswer, sentenceWords, pronunciationInput, pairsDone]);

  const leave = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace(config.kind === 'practice' ? '/(tabs)/practice' : '/(tabs)');
  }, [router, config.kind]);

  const handleClose = useCallback(() => {
    if (session?.phase === 'complete' || outOfHearts) {
      leave();
      return;
    }
    Alert.alert(
      'Leave lesson?',
      'Progress in this session will be lost. Your XP and hearts so far are saved.',
      [
        { text: 'Keep learning', style: 'cancel' },
        { text: 'Leave', style: 'destructive', onPress: leave },
      ]
    );
  }, [session?.phase, outOfHearts, leave]);

  const applyResult = useCallback((result: AnswerResult, type: SkillKey) => {
    const { heartsLeft } = recordQuestionResult(result.correct);
    setHearts(heartsLeft);
    setLastResult(result);
    setSession((s) => (s ? submitAnswer(s, result, type) : s));
    if (!result.correct && heartsLeft <= 0) {
      setOutOfHearts(true);
    }
  }, []);

  const handleCheck = useCallback(() => {
    if (!session || !currentQuestion) return;

    if (currentQuestion.type === 'pronunciation') {
      const result = checkQuestionAnswer(currentQuestion, {
        kind: 'text',
        value: pronunciationInput,
      });
      if (result.almost && !result.correct && pronunciationRetries === 0) {
        setPronunciationRetries(1);
        setLastResult(result);
        return;
      }
      applyResult(result, 'pronunciation');
      return;
    }

    switch (currentQuestion.type) {
      case 'theory':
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
  }, [
    session,
    currentQuestion,
    pronunciationInput,
    pronunciationRetries,
    selectedAnswer,
    sentenceWords,
    applyResult,
  ]);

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

    if (outOfHearts || getHearts() <= 0) {
      setOutOfHearts(true);
      return;
    }

    resetAnswerState();

    if (session.levelState.questionsAnsweredThisLevel >= questionTarget) {
      const result = finishLevelSession(session.levelState, session.totalXP, {
        practice: session.practiceMode != null,
      });
      setCompletion(result);
      setSession({ ...session, phase: 'complete', currentQuestion: null });
      return;
    }

    setSession((s) => (s ? advanceToNextQuestion(s) : s));
  }, [session, resetAnswerState, questionTarget, outOfHearts]);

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

  const handleRefill = useCallback(() => {
    const ok = refillHeartsWithGems(10);
    if (ok) {
      setOutOfHearts(false);
      setHearts(getHearts());
      // Restart session after refill
      if (config.kind === 'level') {
        setSession(createLevelSession(createLevelStateForSession(config.level)));
      } else {
        setSession(
          createPracticeSession(
            createLevelStateForSession(getCurrentLevel()),
            config.mode,
            getWeakestSkill()
          )
        );
      }
      resetAnswerState();
      setCompletion(null);
    } else {
      Alert.alert('Not enough gems', 'Earn gems by completing lessons, then refill hearts.');
    }
  }, [config, resetAnswerState]);

  if (outOfHearts && (!session || session.phase !== 'complete')) {
    return (
      <View
        style={[
          styles.container,
          styles.centered,
          {
            paddingTop: insets.top + Spacing.xxl,
            paddingBottom: insets.bottom + Spacing.xl,
          },
        ]}>
        <Text style={styles.outTitle}>Out of hearts</Text>
        <Text style={styles.outBody}>
          Hearts refill tomorrow, or spend 10 gems to refill now and keep practicing.
        </Text>
        <PrimaryButton label="Refill with 10 gems" onPress={handleRefill} style={styles.outCta} />
        <Pressable onPress={leave} hitSlop={12} style={styles.outLink}>
          <Text style={styles.outLinkText}>Back home</Text>
        </Pressable>
      </View>
    );
  }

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
  const showAlmost =
    !isFeedback && lastResult?.almost && currentQuestion?.type === 'pronunciation';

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
            hearts={hearts}
            onClose={handleClose}
          />
        </View>

        {session.isAdaptivePractice || session.rescueMessage ? (
          <View style={styles.adaptiveBanner}>
            <Text style={styles.adaptiveLabel}>
              {session.practiceMode ? 'Practice' : 'Adaptive'}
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

          {currentQuestion?.type === 'pronunciation' ? (
            <PronunciationRenderer
              question={currentQuestion}
              userInput={pronunciationInput}
              revealed={isFeedback}
              onChangeText={setPronunciationInput}
            />
          ) : null}

          {showAlmost ? (
            <View style={styles.almostBox}>
              <Text style={styles.almostTitle}>Almost!</Text>
              <Text style={styles.almostBody}>
                Close — try the romanization once more.
                {lastResult?.pronunciationScore != null
                  ? ` (${Math.round(lastResult.pronunciationScore * 100)}%)`
                  : ''}
              </Text>
            </View>
          ) : null}

          {isFeedback && lastResult ? (
            <View style={styles.feedbackWrap}>
              <QuizFeedback result={lastResult} />
              {currentQuestion ? (
                <Text style={styles.skillHint}>
                  Skill: {SKILL_LABELS[currentQuestion.type as SkillKey]}
                </Text>
              ) : null}
            </View>
          ) : null}
        </ScrollView>

        <View style={styles.bottomCta}>
          {isFeedback ? (
            <PrimaryButton
              label={getHearts() <= 0 ? 'Out of hearts' : 'Continue'}
              onPress={handleContinue}
            />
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
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.md,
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
  almostBox: {
    marginTop: Spacing.lg,
    backgroundColor: '#FFF8E1',
    borderRadius: Radii.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.gold,
    gap: 4,
  },
  almostTitle: {
    ...Typography.subtitle,
    color: Colors.amber,
  },
  almostBody: { ...Typography.body },
  bottomCta: { paddingVertical: Spacing.md },
  matchHint: {
    ...Typography.caption,
    textAlign: 'center',
    paddingVertical: Spacing.md,
  },
  outTitle: {
    ...Typography.hero,
    color: Colors.heart,
    textAlign: 'center',
  },
  outBody: {
    ...Typography.body,
    textAlign: 'center',
    marginBottom: Spacing.md,
    maxWidth: 320,
  },
  outCta: { alignSelf: 'stretch', width: '100%' },
  outLink: { padding: Spacing.md },
  outLinkText: {
    ...Typography.subtitle,
    color: Colors.accent,
  },
});
