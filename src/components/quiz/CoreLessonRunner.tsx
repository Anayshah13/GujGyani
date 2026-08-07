import { useCallback, useEffect, useMemo, useState } from 'react';
import {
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
import { PronunciationRenderer } from '@/components/quiz/PronunciationQuestion';
import { SpeakButton } from '@/components/SpeakButton';
import { Mascot } from '@/components/Mascot';
import {
  advanceCoreSession,
  createCoreSession,
  getCurrentActivity,
  submitCoreAnswer,
  submitTeachContinue,
  type CoreSessionState,
} from '@/course/lessonEngine';
import type { CourseLesson } from '@/course/types';
import { getConceptMastery } from '@/course/masteryStore';
import { recordQuestionResult } from '@/data/progressStore';
import { useTts } from '@/hooks/useTts';
import type {
  BlanksQuestion,
  PronunciationQuestion,
  SentenceQuestion,
  TheoryQuestion,
  TranslationQuestion,
} from '@/data/types';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';

type Props = {
  lesson: CourseLesson;
};

export function CoreLessonRunner({ lesson }: Props) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { speak, status: ttsStatus } = useTts();

  const [session, setSession] = useState<CoreSessionState>(() => createCoreSession(lesson));
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [pronunciationInput, setPronunciationInput] = useState('');
  const [sentenceWords, setSentenceWords] = useState<string[]>([]);
  const [pairsDone, setPairsDone] = useState(false);

  const current = getCurrentActivity(session);
  const total = session.queue.length;
  const progressIndex = Math.min(session.index + 1, total);

  const resetAnswerState = useCallback(() => {
    setSelectedIndex(null);
    setSelectedAnswer(null);
    setPronunciationInput('');
    setSentenceWords([]);
    setPairsDone(false);
  }, []);

  useEffect(() => {
    resetAnswerState();
  }, [session.index, resetAnswerState]);

  const hasAnswer = useMemo(() => {
    if (!current || current.kind !== 'question') return true;
    switch (current.question.type) {
      case 'theory':
      case 'blanks':
        return selectedAnswer !== null;
      case 'sentence':
        return sentenceWords.length === current.question.correctOrder.length;
      case 'pronunciation':
        return pronunciationInput.trim().length > 0;
      case 'translation':
        return pairsDone;
      default:
        return false;
    }
  }, [current, selectedAnswer, sentenceWords, pronunciationInput, pairsDone]);

  const handleCheck = useCallback(() => {
    if (!current) return;
    if (current.kind === 'teach') {
      setSession((s) => submitTeachContinue(s));
      return;
    }
    const next = submitCoreAnswer(session, {
      selectedAnswer,
      sentenceWords,
      pronunciationInput,
      pairsDone,
    });
    if (next.lastResult) {
      recordQuestionResult(next.lastResult.correct);
    }
    setSession(next);
  }, [current, session, selectedAnswer, sentenceWords, pronunciationInput, pairsDone]);

  const handleContinue = useCallback(() => {
    setSession((s) => advanceCoreSession(s));
  }, []);

  if (session.phase === 'complete') {
    const weak = lesson.concepts.map((c) => getConceptMastery(c));
    return (
      <View
        style={[
          styles.completeWrap,
          { paddingTop: insets.top + Spacing.xxl, paddingBottom: insets.bottom + Spacing.xl },
        ]}>
        <Mascot size="hero" variant="hero" />
        <Text style={styles.completeEyebrow}>Lesson complete</Text>
        <Text style={styles.completeTitle}>{lesson.title}</Text>
        <Text style={styles.completeBody}>
          {session.correctCount} correct · {session.incorrectCount} to review
        </Text>
        <View style={styles.masteryCard}>
          <Text style={styles.masteryLabel}>Concept mastery</Text>
          {weak.map((m) => (
            <Text key={m.conceptId} style={styles.masteryRow}>
              {m.conceptId.replace(/\./g, ' · ')} · {Math.round(m.score)}%
            </Text>
          ))}
        </View>
        <PrimaryButton label="Back to path" onPress={() => router.replace('/(tabs)')} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <View style={styles.headerCopy}>
          <Text style={styles.lessonTitle} numberOfLines={1}>
            {lesson.title}
          </Text>
          <Text style={styles.lessonMeta} numberOfLines={1}>
            {lesson.gujarati}
          </Text>
        </View>
      </View>

      <QuizProgress
        current={progressIndex}
        total={Math.max(total, 1)}
        onClose={() => router.back()}
      />

      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 120 }]}
        keyboardShouldPersistTaps="handled">
        {current?.kind === 'question' && current.isExtraPractice ? (
          <View style={styles.extraBanner}>
            <Text style={styles.extraText}>Extra practice</Text>
            <Text style={styles.extraSub}>
              Targeting: {current.activity.concepts[0]?.replace(/\./g, ' · ')}
            </Text>
          </View>
        ) : null}

        {current?.kind === 'teach' ? (
          <View style={styles.teachCard}>
            <Text style={styles.teachEyebrow}>
              {current.card.provenanceKind === 'source-attested'
                ? 'Source-attested'
                : current.card.provenanceKind === 'derived-pedagogical'
                  ? 'Guided explanation'
                  : 'Generated'}
            </Text>
            <Text style={styles.teachGuj}>{current.card.gujarati}</Text>
            {current.card.transliteration ? (
              <Text style={styles.teachTrans}>{current.card.transliteration}</Text>
            ) : null}
            <Text style={styles.teachEn}>{current.card.english}</Text>
            {current.card.note ? <Text style={styles.teachNote}>{current.card.note}</Text> : null}
            <SpeakButton
              onPress={() => void speak(current.card.gujarati, 'gu')}
              loading={ttsStatus === 'loading'}
              playing={ttsStatus === 'playing'}
              label="Listen"
              style={styles.listenBtn}
            />
          </View>
        ) : null}

        {current?.kind === 'question' ? (
          <View style={styles.questionWrap}>
            {current.activity.label ? (
              <Text style={styles.activityLabel}>{current.activity.label}</Text>
            ) : null}
            {current.question.type === 'theory' ? (
              <TheoryQuestionRenderer
                question={current.question as TheoryQuestion}
                selectedIndex={selectedIndex}
                revealed={session.phase === 'feedback'}
                onSelect={(answer) => {
                  setSelectedAnswer(answer);
                  const q = current.question as TheoryQuestion;
                  setSelectedIndex(q.options.indexOf(answer));
                }}
              />
            ) : null}
            {current.question.type === 'blanks' ? (
              <FillBlankRenderer
                question={current.question as BlanksQuestion}
                selectedIndex={selectedIndex}
                revealed={session.phase === 'feedback'}
                onSelect={(answer) => {
                  const q = current.question as BlanksQuestion;
                  setSelectedAnswer(answer);
                  const opts = [q.answer, ...q.hints];
                  const seed = q.id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
                  const shuffled = [...opts].sort((a, b) => {
                    const ha = (a.charCodeAt(0) * 31 + seed) % 100;
                    const hb = (b.charCodeAt(0) * 31 + seed) % 100;
                    return ha - hb;
                  });
                  setSelectedIndex(shuffled.indexOf(answer));
                }}
              />
            ) : null}
            {current.question.type === 'sentence' ? (
              <SentenceOrderRenderer
                question={current.question as SentenceQuestion}
                selectedWords={sentenceWords}
                revealed={session.phase === 'feedback'}
                onTapWord={(word, fromSelected) => {
                  if (fromSelected) {
                    setSentenceWords((prev) => {
                      const idx = prev.indexOf(word);
                      if (idx < 0) return prev;
                      const next = [...prev];
                      next.splice(idx, 1);
                      return next;
                    });
                  } else {
                    setSentenceWords((prev) => [...prev, word]);
                  }
                }}
              />
            ) : null}
            {current.question.type === 'translation' ? (
              <MatchPairsRenderer
                question={current.question as TranslationQuestion}
                revealed={session.phase === 'feedback'}
                onComplete={() => setPairsDone(true)}
              />
            ) : null}
            {current.question.type === 'pronunciation' ? (
              <PronunciationRenderer
                question={current.question as PronunciationQuestion}
                userInput={pronunciationInput}
                revealed={session.phase === 'feedback'}
                onChangeText={setPronunciationInput}
              />
            ) : null}
          </View>
        ) : null}

        {session.phase === 'feedback' && session.lastResult ? (
          <View style={styles.feedbackBlock}>
            <QuizFeedback result={session.lastResult} />
            {session.groundedExplanation ? (
              <View style={styles.groundedCard}>
                <Text style={styles.groundedTitle}>Why (source-grounded)</Text>
                <Text style={styles.groundedBody}>{session.groundedExplanation}</Text>
              </View>
            ) : null}
          </View>
        ) : null}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.md }]}>
        {session.phase === 'feedback' ? (
          <PrimaryButton label="Continue" onPress={handleContinue} />
        ) : (
          <PrimaryButton
            label={current?.kind === 'teach' ? 'Got it' : 'Check'}
            onPress={handleCheck}
            disabled={current?.kind === 'question' ? !hasAnswer : false}
          />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  headerCopy: { minWidth: 0 },
  lessonTitle: { ...Typography.subtitle, fontSize: 18 },
  lessonMeta: { ...Typography.caption, color: Colors.textSecondary },
  body: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    gap: Spacing.lg,
  },
  extraBanner: {
    backgroundColor: Colors.accentSoft,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.accent,
  },
  extraText: {
    ...Typography.label,
    color: Colors.accent,
    fontWeight: '800',
  },
  extraSub: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  teachCard: {
    backgroundColor: Colors.card,
    borderRadius: Radii.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    gap: Spacing.sm,
    ...Shadows.card,
  },
  teachEyebrow: {
    ...Typography.caption,
    color: Colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontWeight: '700',
  },
  teachGuj: {
    ...Typography.gujaratiLg,
    color: Colors.burnt,
    fontSize: 36,
  },
  teachTrans: { ...Typography.body, color: Colors.textSecondary },
  teachEn: { ...Typography.subtitle, fontSize: 18 },
  teachNote: { ...Typography.caption, color: Colors.textSecondary, marginTop: Spacing.xs },
  listenBtn: { alignSelf: 'flex-start', marginTop: Spacing.sm },
  questionWrap: { gap: Spacing.md },
  activityLabel: {
    ...Typography.label,
    color: Colors.amber,
  },
  feedbackBlock: { gap: Spacing.md },
  groundedCard: {
    backgroundColor: Colors.cardMuted,
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.xs,
  },
  groundedTitle: {
    ...Typography.label,
    color: Colors.accent,
  },
  groundedBody: {
    ...Typography.body,
    fontSize: 14,
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.bg,
  },
  completeWrap: {
    flex: 1,
    backgroundColor: Colors.bg,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  completeEyebrow: { ...Typography.label, color: Colors.muted },
  completeTitle: { ...Typography.title, color: Colors.accent, textAlign: 'center' },
  completeBody: { ...Typography.body, textAlign: 'center' },
  masteryCard: {
    alignSelf: 'stretch',
    backgroundColor: Colors.card,
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    gap: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.border,
    marginVertical: Spacing.md,
  },
  masteryLabel: { ...Typography.label, color: Colors.muted, marginBottom: 4 },
  masteryRow: { ...Typography.body, fontSize: 14, textTransform: 'capitalize' },
});
