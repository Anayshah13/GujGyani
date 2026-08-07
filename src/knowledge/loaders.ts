/**
 * Canonical loaders.
 *
 * Curriculum entities  → data/phase3  (pipeline 3c)
 * Assessment bank      → question_bank/ (pipeline phase 4)
 * Retrieval artifacts  → question_bank/ (pipeline phase 5)
 *
 * Historical data/phase1 and data/phase2 are NOT loaded at runtime.
 */

declare const require: (path: string) => unknown;

export type RawDataset<T> = {
  schema_version?: string;
  count?: number;
  [key: string]: unknown;
} & T;

export function loadPhase3Vocabulary() {
  return require('../../data/phase3/vocabulary.json') as RawDataset<{
    vocabulary: Array<Record<string, unknown>>;
  }>;
}

export function loadPhase3Phrases() {
  return require('../../data/phase3/phrases.json') as RawDataset<{
    phrases: Array<Record<string, unknown>>;
  }>;
}

export function loadPhase3Grammar() {
  return require('../../data/phase3/grammar.json') as RawDataset<{
    grammar: Array<Record<string, unknown>>;
  }>;
}

export function loadPhase3Examples() {
  return require('../../data/phase3/examples.json') as RawDataset<{
    examples: Array<Record<string, unknown>>;
  }>;
}

export function loadPhase3Dialogues() {
  return require('../../data/phase3/dialogues.json') as RawDataset<{
    dialogues: Array<Record<string, unknown>>;
  }>;
}

export function loadPhase3Reading() {
  return require('../../data/phase3/reading.json') as RawDataset<{
    reading: Array<Record<string, unknown>>;
  }>;
}

export function loadPhase3CulturalNotes() {
  return require('../../data/phase3/cultural_notes.json') as RawDataset<{
    cultural_notes: Array<Record<string, unknown>>;
  }>;
}

export function loadPhase3Skills() {
  return require('../../data/phase3/skills.json') as RawDataset<{
    skills: Array<Record<string, unknown>>;
  }>;
}

export function loadPhase3Lessons() {
  return require('../../data/phase3/lessons.json') as RawDataset<{
    lessons: Array<Record<string, unknown>>;
  }>;
}

type QuestionBankFile = {
  questions?: Array<Record<string, unknown>>;
} & Array<Record<string, unknown>>;

type TraceabilityFile = {
  traceability?: Array<Record<string, unknown>>;
  questions?: Array<Record<string, unknown>>;
} & Array<Record<string, unknown>>;

/**
 * Metro requires static require() paths — no template literals.
 * Prefer full root question_bank (includes Phase 5 artifacts).
 */
const QUESTION_BANK_LESSONS: Record<
  1 | 2 | 3 | 4 | 5,
  { questions: QuestionBankFile; traceability: TraceabilityFile }
> = {
  1: {
    questions: require('../../question_bank/lesson_001/questions.json') as QuestionBankFile,
    traceability: require('../../question_bank/lesson_001/traceability.json') as TraceabilityFile,
  },
  2: {
    questions: require('../../question_bank/lesson_002/questions.json') as QuestionBankFile,
    traceability: require('../../question_bank/lesson_002/traceability.json') as TraceabilityFile,
  },
  3: {
    questions: require('../../question_bank/lesson_003/questions.json') as QuestionBankFile,
    traceability: require('../../question_bank/lesson_003/traceability.json') as TraceabilityFile,
  },
  4: {
    questions: require('../../question_bank/lesson_004/questions.json') as QuestionBankFile,
    traceability: require('../../question_bank/lesson_004/traceability.json') as TraceabilityFile,
  },
  5: {
    questions: require('../../question_bank/lesson_005/questions.json') as QuestionBankFile,
    traceability: require('../../question_bank/lesson_005/traceability.json') as TraceabilityFile,
  },
};

export function loadQuestionBankLesson(lessonNum: 1 | 2 | 3 | 4 | 5) {
  return QUESTION_BANK_LESSONS[lessonNum];
}

export function loadQuestionBankMetadata() {
  return require('../../question_bank/question_bank_metadata.json') as Record<string, unknown>;
}

export function loadAdaptiveRules() {
  return require('../../question_bank/adaptive_rules.json') as {
    mastery_threshold: number;
    spaced_repetition: { intervals_days: number[]; easiness_factor_default: number };
    remediation: {
      failed_question_action: string;
      low_mastery_rule: string;
    };
  };
}

export function loadRetrievalIndex() {
  return require('../../question_bank/retrieval_index.json') as {
    schema_version: string;
    total_indexed_entities: number;
    index: Array<Record<string, unknown>>;
  };
}

export function loadRagChunks() {
  return require('../../question_bank/rag_chunks.json') as {
    chunks?: Array<Record<string, unknown>>;
  } & Array<Record<string, unknown>>;
}

export function loadLessonDependencies() {
  return require('../../question_bank/lesson_dependencies.json') as Record<string, unknown>;
}
