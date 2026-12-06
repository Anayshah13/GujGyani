/**
 * Level + practice quiz session engine.
 */

import {
  type LevelState,
  type SkillKey,
  ALL_SKILLS,
  SKILL_LABELS,
  getNextQuestionType,
  processAnswer,
} from './adaptiveEngine';
import { awardXP } from './gamification';
import {
  getGovernmentQuestions,
  type GovernmentTrackId,
} from './governmentJobs';
import {
  getPracticeQuestion,
  getQuestionByLevelAndType,
  getRandomFallbackQuestion,
  getRevisionQuestion,
} from './questions';
import type { Question } from './types';
import { toLearnerTip } from '@/utils/learnerCopy';
import { getKnowledgeRetriever } from '@/knowledge/retriever';
import {
  generateGujaratiQuestionFromContext,
  getGemmaStatus,
} from '@/services/gemma';

export const QUESTIONS_PER_SESSION = 5;
export const CAREER_QUESTIONS_PER_SESSION = 10;

export type PracticeMode = 'weak' | 'revision';

export type AnswerResult = {
  correct: boolean;
  xpEarned: number;
  correctAnswer: string;
  explanation: string;
  pronunciationScore?: number;
  almost?: boolean;
};

export type LevelSessionState = {
  level: number;
  levelState: LevelState;
  askedTypes: SkillKey[];
  askedIds: string[];
  currentQuestion: Question | null;
  answers: AnswerResult[];
  totalXP: number;
  correctCount: number;
  incorrectCount: number;
  skillsAtStart: LevelState['skills'];
  isAdaptivePractice: boolean;
  rescueMessage: string | null;
  phase: 'answering' | 'feedback' | 'complete';
  combo: number;
  /** null = path lesson; otherwise a practice drill */
  practiceMode: PracticeMode | null;
  /** Career prep track (government jobs); mutually exclusive with practiceMode */
  careerTrack: GovernmentTrackId | null;
  /** Fixed question list for career sessions */
  careerQuestions: Question[] | null;
  focusSkill: SkillKey | null;
  questionTarget: number;
};

function pickQuestion(
  level: number,
  type: SkillKey,
  excludeIds: string[]
): Question | undefined {
  return (
    getQuestionByLevelAndType(level, type) ??
    getRandomFallbackQuestion(level, type, excludeIds)
  );
}

function rescueLabel(skill: SkillKey): string {
  return `Extra practice: ${SKILL_LABELS[skill]}`;
}

export function createLevelSession(levelState: LevelState): LevelSessionState {
  const askedTypes: SkillKey[] = [];
  const type = getNextQuestionType(levelState, askedTypes);
  const question = pickQuestion(levelState.currentLevel, type, []);
  const isRescue = Boolean(levelState.skillRescueMode && levelState.rescueSkill);

  return {
    level: levelState.currentLevel,
    levelState: {
      ...levelState,
      skills: { ...levelState.skills },
      questionsAnsweredThisLevel: 0,
      hardcodedDone: false,
    },
    askedTypes,
    askedIds: question ? [question.id] : [],
    currentQuestion: question ?? null,
    answers: [],
    totalXP: 0,
    correctCount: 0,
    incorrectCount: 0,
    skillsAtStart: { ...levelState.skills },
    isAdaptivePractice: isRescue,
    rescueMessage: isRescue && levelState.rescueSkill ? rescueLabel(levelState.rescueSkill) : null,
    phase: 'answering',
    combo: 0,
    practiceMode: null,
    careerTrack: null,
    careerQuestions: null,
    focusSkill: null,
    questionTarget: QUESTIONS_PER_SESSION,
  };
}

export function createPracticeSession(
  levelState: LevelState,
  mode: PracticeMode,
  focusSkill: SkillKey
): LevelSessionState {
  const maxLevel = levelState.currentLevel;
  const question =
    mode === 'weak'
      ? getPracticeQuestion(maxLevel, focusSkill, [])
      : getRevisionQuestion(maxLevel, []);

  const banner =
    mode === 'weak'
      ? `Weak skill: ${SKILL_LABELS[focusSkill]}`
      : 'Daily revision mix';

  return {
    level: maxLevel,
    levelState: {
      ...levelState,
      skills: { ...levelState.skills },
      questionsAnsweredThisLevel: 0,
      hardcodedDone: false,
      skillRescueMode: mode === 'weak',
      rescueSkill: mode === 'weak' ? focusSkill : null,
    },
    askedTypes: question ? [question.type as SkillKey] : [],
    askedIds: question ? [question.id] : [],
    currentQuestion: question ?? null,
    answers: [],
    totalXP: 0,
    correctCount: 0,
    incorrectCount: 0,
    skillsAtStart: { ...levelState.skills },
    isAdaptivePractice: true,
    rescueMessage: banner,
    phase: 'answering',
    combo: 0,
    practiceMode: mode,
    careerTrack: null,
    careerQuestions: null,
    focusSkill: mode === 'weak' ? focusSkill : null,
    questionTarget: QUESTIONS_PER_SESSION,
  };
}

const CAREER_BANNERS: Record<GovernmentTrackId, string> = {
  nurse: 'Career prep: Nursing Gujarati',
  police: 'Career prep: Police Gujarati',
  gpsc: 'Career prep: GPSC / IAS Gujarati',
};

export function createCareerSession(
  levelState: LevelState,
  track: GovernmentTrackId
): LevelSessionState {
  const questions = getGovernmentQuestions(track);
  const question = questions[0] ?? null;
  const maxLevel = levelState.currentLevel;

  return {
    level: maxLevel,
    levelState: {
      ...levelState,
      skills: { ...levelState.skills },
      questionsAnsweredThisLevel: 0,
      hardcodedDone: false,
      skillRescueMode: false,
      rescueSkill: null,
    },
    askedTypes: question ? [question.type as SkillKey] : [],
    askedIds: question ? [question.id] : [],
    currentQuestion: question,
    answers: [],
    totalXP: 0,
    correctCount: 0,
    incorrectCount: 0,
    skillsAtStart: { ...levelState.skills },
    isAdaptivePractice: true,
    rescueMessage: CAREER_BANNERS[track],
    phase: 'answering',
    combo: 0,
    practiceMode: null,
    careerTrack: track,
    careerQuestions: questions,
    focusSkill: null,
    questionTarget: Math.min(CAREER_QUESTIONS_PER_SESSION, questions.length),
  };
}

function formatCorrectAnswer(question: Question): string {
  switch (question.type) {
    case 'theory':
    case 'blanks':
    case 'listen_choice':
    case 'odd_one_out':
      return question.answer;
    case 'spot_error':
      return question.correctWord;
    case 'sentence':
      return question.correctOrder.join(' ');
    case 'translation':
      return question.pairs.map((p) => `${p.english} → ${p.gujarati}`).join(', ');
  }
}

export type UserAnswer =
  | { kind: 'option'; value: string }
  | { kind: 'words'; value: string[] }
  | { kind: 'text'; value: string }
  | { kind: 'pairs-complete'; allCorrect: boolean }
  | { kind: 'index'; value: number };

export function checkQuestionAnswer(question: Question, answer: UserAnswer): AnswerResult {
  const explanation = toLearnerTip(question.explanation);

  switch (question.type) {
    case 'theory':
    case 'listen_choice':
    case 'odd_one_out': {
      const value = answer.kind === 'option' ? answer.value : '';
      const correct = value === question.answer;
      return {
        correct,
        xpEarned: 0,
        correctAnswer: question.answer,
        explanation,
      };
    }
    case 'blanks': {
      const value = answer.kind === 'option' ? answer.value : '';
      const correct = value.trim() === question.answer.trim();
      return {
        correct,
        xpEarned: 0,
        correctAnswer: question.answer,
        explanation,
      };
    }
    case 'spot_error': {
      const value = answer.kind === 'index' ? answer.value : -1;
      const correct = value === question.errorIndex;
      return {
        correct,
        xpEarned: 0,
        correctAnswer: question.correctWord,
        explanation,
      };
    }
    case 'sentence': {
      const words = answer.kind === 'words' ? answer.value : [];
      const correct =
        words.length === question.correctOrder.length &&
        words.every((w, i) => w === question.correctOrder[i]);
      return {
        correct,
        xpEarned: 0,
        correctAnswer: question.correctOrder.join(' '),
        explanation,
      };
    }
    case 'translation': {
      const correct = answer.kind === 'pairs-complete' ? answer.allCorrect : false;
      return {
        correct,
        xpEarned: 0,
        correctAnswer: formatCorrectAnswer(question),
        explanation,
      };
    }
  }
}

export function submitAnswer(
  session: LevelSessionState,
  result: AnswerResult,
  questionType: SkillKey
): LevelSessionState {
  const nextCombo = result.correct ? session.combo + 1 : 0;
  const xpEarned = awardXP(result.correct, nextCombo);
  const scored: AnswerResult = { ...result, xpEarned };

  const nextLevelState = processAnswer(session.levelState, questionType, result.correct);
  const askedTypes = [...session.askedTypes, questionType];

  return {
    ...session,
    levelState: nextLevelState,
    askedTypes,
    answers: [...session.answers, scored],
    totalXP: session.totalXP + xpEarned,
    correctCount: session.correctCount + (result.correct ? 1 : 0),
    incorrectCount: session.incorrectCount + (result.correct ? 0 : 1),
    combo: nextCombo,
    phase: 'feedback',
    isAdaptivePractice:
      nextLevelState.skillRescueMode ||
      session.practiceMode != null ||
      session.careerTrack != null,
    rescueMessage:
      session.practiceMode != null || session.careerTrack != null
        ? session.rescueMessage
        : nextLevelState.skillRescueMode && nextLevelState.rescueSkill
          ? rescueLabel(nextLevelState.rescueSkill)
          : session.rescueMessage,
  };
}

function nextPracticeQuestion(session: LevelSessionState): Question | undefined {
  const maxLevel = session.level;
  if (session.practiceMode === 'weak' && session.focusSkill) {
    return getPracticeQuestion(maxLevel, session.focusSkill, session.askedIds);
  }
  // Rotate through skills for revision variety
  const nextType =
    ALL_SKILLS[session.answers.length % ALL_SKILLS.length] ?? ALL_SKILLS[0];
  return (
    getRevisionQuestion(maxLevel, session.askedIds, [nextType]) ??
    getRevisionQuestion(maxLevel, session.askedIds)
  );
}

function nextCareerQuestion(session: LevelSessionState): Question | undefined {
  const list = session.careerQuestions;
  if (!list) return undefined;
  return list[session.answers.length];
}

export function advanceToNextQuestion(session: LevelSessionState): LevelSessionState {
  if (session.levelState.questionsAnsweredThisLevel >= session.questionTarget) {
    return { ...session, phase: 'complete', currentQuestion: null };
  }

  if (session.careerTrack) {
    const question = nextCareerQuestion(session);
    return {
      ...session,
      currentQuestion: question ?? null,
      askedIds: question ? [...session.askedIds, question.id] : session.askedIds,
      askedTypes: question
        ? [...session.askedTypes, question.type as SkillKey]
        : session.askedTypes,
      phase: 'answering',
      isAdaptivePractice: true,
      rescueMessage: session.rescueMessage,
    };
  }

  if (session.practiceMode) {
    const question = nextPracticeQuestion(session);
    return {
      ...session,
      currentQuestion: question ?? null,
      askedIds: question ? [...session.askedIds, question.id] : session.askedIds,
      askedTypes: question
        ? [...session.askedTypes, question.type as SkillKey]
        : session.askedTypes,
      phase: 'answering',
      isAdaptivePractice: true,
      rescueMessage: session.rescueMessage,
    };
  }

  const type = getNextQuestionType(session.levelState, session.askedTypes);
  const question = pickQuestion(session.level, type, session.askedIds);
  const isRescue = Boolean(
    session.levelState.skillRescueMode && session.levelState.rescueSkill === type
  );

  return {
    ...session,
    currentQuestion: question ?? null,
    askedIds: question ? [...session.askedIds, question.id] : session.askedIds,
    phase: 'answering',
    isAdaptivePractice: isRescue,
    rescueMessage:
      isRescue && session.levelState.rescueSkill
        ? rescueLabel(session.levelState.rescueSkill)
        : null,
  };
}

/**
 * Async helper for quiz screens that want to use offline Gemma 4 E2B
 * for `theory` questions when the model is loaded, falling back to
 * static questions if Gemma is unavailable, has no RAG hits, or fails validation.
 */
export async function pickQuestionWithGemmaFallback(
  level: number,
  type: SkillKey,
  excludeIds: string[]
): Promise<Question | undefined> {
  console.log(`[GEMMA] pickQuestionWithGemmaFallback called (level=${level}, type=${type})`);
  if (type === 'theory') {
    const gemmaStatus = getGemmaStatus().status;
    console.log(`[GEMMA] Theory question requested (level=${level}, status=${gemmaStatus})`);
    if (gemmaStatus !== 'loaded') {
      console.log(`[GEMMA] Using static fallback: model not loaded (status=${gemmaStatus})`);
    } else {
      try {
        const retriever = getKnowledgeRetriever();
        const difficultyMax = Math.max(1, Math.min(4, Math.ceil(level / 10)));
        const hits = retriever.retrieve({ difficultyMax, limit: 4 });
        console.log(`[GEMMA] RAG retriever returned ${hits.length} hits (difficultyMax=${difficultyMax})`);
        if (hits.length > 0) {
          const chunks = hits
            .map((h) => retriever.getChunkByEntityId(h.entity.id))
            .filter((c): c is NonNullable<typeof c> => Boolean(c));
          console.log(`[GEMMA] RAG matched ${chunks.length} chunks`);
          const generated = await generateGujaratiQuestionFromContext({
            hits,
            chunks,
            level,
            cacheKey: `L${level}_theory`,
          });
          if (generated && !excludeIds.includes(generated.id)) {
            return generated;
          }
          console.log(
            `[GEMMA] Using static fallback: ${
              generated ? 'generated question already in excludeIds' : 'generation returned null'
            }`
          );
        } else {
          console.log('[GEMMA] Using static fallback: RAG retriever returned 0 hits');
        }
      } catch (err) {
        console.log(
          `[GEMMA] Using static fallback: error during generation (${
            err instanceof Error ? err.message : String(err)
          })`
        );
      }
    }
  }
  return pickQuestion(level, type, excludeIds);
}
