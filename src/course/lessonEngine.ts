/**
 * Core lesson session engine.
 * Resolves activities → question_bank QST items or teach cards.
 * Adaptive injection uses concept weakness + QST pool (not exercise-format weakness).
 */

import { getQuestionBank, type BankQuestion } from '@/knowledge/questionBank';
import { getKnowledgeRetriever } from '@/knowledge/retriever';
import type { ConceptId } from '@/knowledge/types';
import {
  getWeakestConcept,
  recordConceptResult,
  markCoreLessonComplete,
} from './masteryStore';
import type { CourseLesson, LessonActivity, TeachCardContent } from './types';
import type { AnswerResult } from '@/data/quizEngine';
import {
  isPronunciationAlmost,
  isPronunciationCorrect,
  scorePronunciation,
} from '@/data/speech';
import type { Question } from '@/data/types';
import { awardXP } from '@/data/gamification';

export type ResolvedActivity =
  | {
      kind: 'teach';
      activity: LessonActivity;
      card: TeachCardContent;
    }
  | {
      kind: 'question';
      activity: LessonActivity;
      question: Question;
      bankQuestion?: BankQuestion;
      isExtraPractice: boolean;
    };

export type CoreSessionState = {
  lesson: CourseLesson;
  queue: ResolvedActivity[];
  index: number;
  phase: 'activity' | 'feedback' | 'complete';
  lastResult: AnswerResult | null;
  correctCount: number;
  incorrectCount: number;
  askedBankIds: string[];
  adaptiveInjected: boolean;
  groundedExplanation: string | null;
};

function resolveActivity(
  activity: LessonActivity,
  isExtra = false
): ResolvedActivity | null {
  if (activity.activityType === 'teach_card' && activity.teachCard) {
    return { kind: 'teach', activity, card: activity.teachCard };
  }

  if (activity.bankQuestionId) {
    const bank = getQuestionBank().getById(activity.bankQuestionId);
    if (!bank) return null;
    const question: Question = (({ bankLessonId: _bl, trace: _tr, ...rest }) => rest)(bank);
    return {
      kind: 'question',
      activity,
      question,
      bankQuestion: bank,
      isExtraPractice: isExtra || Boolean(activity.isExtraPractice),
    };
  }

  return null;
}

export function createCoreSession(lesson: CourseLesson): CoreSessionState {
  const queue = lesson.activities
    .map((a) => resolveActivity(a))
    .filter((a): a is ResolvedActivity => Boolean(a));

  return {
    lesson,
    queue,
    index: 0,
    phase: 'activity',
    lastResult: null,
    correctCount: 0,
    incorrectCount: 0,
    askedBankIds: queue
      .filter((q) => q.kind === 'question')
      .map((q) => q.question.id),
    adaptiveInjected: false,
    groundedExplanation: null,
  };
}

export function getCurrentActivity(session: CoreSessionState): ResolvedActivity | null {
  return session.queue[session.index] ?? null;
}

function gradeQuestion(
  question: Question,
  input: {
    selectedAnswer?: string | null;
    sentenceWords?: string[];
    pronunciationInput?: string;
    pairsDone?: boolean;
  }
): AnswerResult {
  switch (question.type) {
    case 'theory':
    case 'blanks': {
      const correct = (input.selectedAnswer ?? '') === question.answer;
      return {
        correct,
        xpEarned: awardXP(correct, 0),
        correctAnswer: question.answer,
        explanation: question.explanation,
      };
    }
    case 'sentence': {
      const ok =
        (input.sentenceWords ?? []).length === question.correctOrder.length &&
        (input.sentenceWords ?? []).every((w, i) => w === question.correctOrder[i]);
      return {
        correct: ok,
        xpEarned: awardXP(ok, 0),
        correctAnswer: question.correctOrder.join(' '),
        explanation: question.explanation,
      };
    }
    case 'pronunciation': {
      const expected = question.targetRomanized;
      const got = input.pronunciationInput ?? '';
      const score = scorePronunciation(expected, got);
      const correct = isPronunciationCorrect(expected, got);
      const almost = !correct && isPronunciationAlmost(expected, got);
      return {
        correct,
        almost,
        pronunciationScore: score,
        xpEarned: awardXP(correct, 0),
        correctAnswer: question.targetRomanized,
        explanation: question.explanation,
      };
    }
    case 'translation': {
      const correct = Boolean(input.pairsDone);
      return {
        correct,
        xpEarned: awardXP(correct, 0),
        correctAnswer: question.pairs.map((p) => `${p.english} → ${p.gujarati}`).join('; '),
        explanation: question.explanation,
      };
    }
    default:
      return {
        correct: false,
        xpEarned: 0,
        correctAnswer: '',
        explanation: '',
      };
  }
}

function buildGroundedExplanation(
  concepts: ConceptId[],
  bankQuestion?: BankQuestion
): string | null {
  const retriever = getKnowledgeRetriever();
  const entityIds = [
    ...(bankQuestion?.trace.grammarIds ?? []),
    ...(bankQuestion?.trace.exampleIds ?? []).slice(0, 2),
    ...(bankQuestion?.trace.hintExamples ?? []).slice(0, 2),
  ];
  const grounding = retriever.explainGrounding(entityIds);
  const grammar = grounding.entities.find((e) => e.entityType === 'grammar');
  const chunk = entityIds.map((id) => retriever.getChunkByEntityId(id)).find(Boolean);

  const parts: string[] = [];
  if (concepts.length) {
    parts.push(`Focus concept: ${concepts.join(', ')}`);
  }
  if (grammar && 'explanation' in grammar && grammar.explanation) {
    parts.push(String(grammar.explanation).slice(0, 280));
  } else if (chunk?.text) {
    parts.push(chunk.text.slice(0, 280));
  }
  if (grounding.sourceReferences[0]) {
    parts.push(`Source: ${grounding.sourceReferences[0]}`);
  }
  return parts.length ? parts.join('\n\n') : null;
}

function maybeInjectAdaptive(
  session: CoreSessionState,
  failedConcepts: ConceptId[]
): CoreSessionState {
  if (session.adaptiveInjected || failedConcepts.length === 0) return session;

  const weak = failedConcepts[0] ?? getWeakestConcept();
  if (!weak) return session;

  const pick = getQuestionBank().pickAdaptiveForConcept(weak, session.askedBankIds, [
    'blanks',
    'sentence',
    'theory',
  ]);
  if (!pick) return session;

  const extra: LessonActivity = {
    id: `adaptive-${pick.id}`,
    pedagogy: 'adaptive_extra',
    activityType: 'bank_question',
    concepts: [weak],
    bankQuestionId: pick.id,
    isExtraPractice: true,
    label: 'Extra practice',
  };
  const resolved = resolveActivity(extra, true);
  if (!resolved) return session;

  const insertAt = Math.min(session.index + 1, session.queue.length);
  const queue = [...session.queue];
  queue.splice(insertAt, 0, resolved);

  return {
    ...session,
    queue,
    askedBankIds: [...session.askedBankIds, pick.id],
    adaptiveInjected: true,
  };
}

export function submitTeachContinue(session: CoreSessionState): CoreSessionState {
  const nextIndex = session.index + 1;
  if (nextIndex >= session.queue.length) {
    markCoreLessonComplete(session.lesson.id);
    return { ...session, phase: 'complete', index: nextIndex };
  }
  return { ...session, index: nextIndex, phase: 'activity', lastResult: null, groundedExplanation: null };
}

export function submitCoreAnswer(
  session: CoreSessionState,
  input: {
    selectedAnswer?: string | null;
    sentenceWords?: string[];
    pronunciationInput?: string;
    pairsDone?: boolean;
  }
): CoreSessionState {
  const current = getCurrentActivity(session);
  if (!current || current.kind !== 'question') return session;

  const result = gradeQuestion(current.question, input);
  const concepts = current.activity.concepts;

  for (const c of concepts) {
    recordConceptResult(c, result.correct);
  }

  let grounded: string | null = null;
  if (!result.correct) {
    grounded = buildGroundedExplanation(concepts, current.bankQuestion);
  }

  let next: CoreSessionState = {
    ...session,
    lastResult: result,
    phase: 'feedback',
    groundedExplanation: grounded,
    correctCount: session.correctCount + (result.correct ? 1 : 0),
    incorrectCount: session.incorrectCount + (result.correct ? 0 : 1),
  };

  if (!result.correct) {
    next = maybeInjectAdaptive(next, concepts);
  }

  return next;
}

export function advanceCoreSession(session: CoreSessionState): CoreSessionState {
  const nextIndex = session.index + 1;
  if (nextIndex >= session.queue.length) {
    markCoreLessonComplete(session.lesson.id);
    return { ...session, phase: 'complete', index: nextIndex, lastResult: null };
  }
  return {
    ...session,
    index: nextIndex,
    phase: 'activity',
    lastResult: null,
    groundedExplanation: null,
  };
}
