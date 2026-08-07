/**
 * Phase 4 assessment bank — loaded from GujGyaniOffline.sqlite
 * Questions (QST-*) with academic traceability into VOC/PHR/GRM/EXS/SKL.
 */

import type { Question, QuestionType } from '@/data/types';
import { conceptsForKnowledgeIds } from './concepts';
import {
  loadAppConfig,
  loadQuestionRows,
  loadTraceRows,
  openOfflineDatabase,
  type QuestionRow,
  type TraceRow,
} from './offlineDb';
import type { ConceptId } from './types';

export type QuestionTraceability = {
  questionId: string;
  lessonId: string;
  grammarIds: string[];
  vocabularyIds: string[];
  exampleIds: string[];
  dialogueIds: string[];
  readingIds: string[];
  skillIds: string[];
  learningObjectives: string[];
  difficulty: number;
  estimatedTime?: number;
  cognitiveLevel?: string;
  hintExamples: string[];
  sourceReferences: string[];
  /** Derived from linked knowledge IDs via concept map. */
  conceptIds: ConceptId[];
};

export type BankQuestion = Question & {
  bankLessonId: string;
  trace: QuestionTraceability;
};

export type AdaptiveRules = {
  mastery_threshold: number;
  spaced_repetition: { intervals_days: number[]; easiness_factor_default: number };
  remediation: {
    failed_question_action: string;
    low_mastery_rule: string;
  };
};

const DEFAULT_ADAPTIVE_RULES: AdaptiveRules = {
  mastery_threshold: 0.8,
  spaced_repetition: {
    intervals_days: [1, 3, 7, 14, 30],
    easiness_factor_default: 2.5,
  },
  remediation: {
    failed_question_action: 'trigger_grammar_review',
    low_mastery_rule:
      'If lesson accuracy < 80%, inject targeted Blanks and Sentence questions before advancing.',
  },
};

function asStringArray(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
}

function mapTrace(raw: Record<string, unknown>): QuestionTraceability {
  const grammarIds = asStringArray(raw.grammar_ids);
  const vocabularyIds = asStringArray(raw.vocabulary_ids);
  const exampleIds = asStringArray(raw.example_ids);
  const dialogueIds = asStringArray(raw.dialogue_ids);
  const readingIds = asStringArray(raw.reading_ids);
  const skillIds = asStringArray(raw.skill_ids);
  const linked = [...grammarIds, ...vocabularyIds, ...exampleIds, ...skillIds];
  return {
    questionId: String(raw.question_id),
    lessonId: String(raw.lesson_id),
    grammarIds,
    vocabularyIds,
    exampleIds,
    dialogueIds,
    readingIds,
    skillIds,
    learningObjectives: asStringArray(raw.learning_objectives),
    difficulty: typeof raw.difficulty === 'number' ? raw.difficulty : 1,
    estimatedTime: typeof raw.estimated_time === 'number' ? raw.estimated_time : undefined,
    cognitiveLevel: typeof raw.cognitive_level === 'string' ? raw.cognitive_level : undefined,
    hintExamples: asStringArray(raw.hint_examples),
    sourceReferences: asStringArray(raw.source_references),
    conceptIds: conceptsForKnowledgeIds(linked),
  };
}

function isQuestionType(t: unknown): t is QuestionType {
  return (
    t === 'theory' ||
    t === 'sentence' ||
    t === 'translation' ||
    t === 'blanks' ||
    t === 'listen_choice' ||
    t === 'odd_one_out' ||
    t === 'spot_error'
  );
}

function isRetiredStem(question: string, gujaratiText: string): boolean {
  const q = question.toLowerCase();
  if (q.includes('core principle')) return true;
  if (q.includes('common mistake should learners avoid')) return true;
  if (q.includes('which core principle')) return true;
  if (gujaratiText.includes('\n') && gujaratiText.length > 60) return true;
  if (gujaratiText.length > 120) return true;
  return false;
}

function mapQuestion(
  raw: Record<string, unknown>,
  trace: QuestionTraceability
): BankQuestion | null {
  if (raw.type === 'pronunciation') return null;
  if (!isQuestionType(raw.type) || typeof raw.id !== 'string') return null;

  const questionText = String(raw.question ?? '');
  const gujaratiText = String(raw.gujaratiText ?? '');
  if (isRetiredStem(questionText, gujaratiText)) return null;

  const base = {
    id: raw.id,
    level: typeof raw.level === 'number' ? raw.level : 1,
    type: raw.type,
    question: questionText,
    explanation: String(raw.explanation ?? ''),
  };

  let question: Question;
  switch (raw.type) {
    case 'theory':
      question = {
        ...base,
        type: 'theory',
        gujaratiText: String(raw.gujaratiText ?? ''),
        options: (raw.options as [string, string, string, string]) ?? ['', '', '', ''],
        answer: String(raw.answer ?? ''),
      };
      break;
    case 'sentence':
      question = {
        ...base,
        type: 'sentence',
        gujaratiText: String(raw.gujaratiText ?? ''),
        spokenText: String(raw.spokenText ?? ''),
        wordBlocks: asStringArray(raw.wordBlocks),
        correctOrder: asStringArray(raw.correctOrder),
      };
      break;
    case 'translation':
      question = {
        ...base,
        type: 'translation',
        pairs: Array.isArray(raw.pairs)
          ? raw.pairs.map((p: { english?: string; gujarati?: string }) => ({
              english: String(p.english ?? ''),
              gujarati: String(p.gujarati ?? ''),
            }))
          : [],
      };
      break;
    case 'blanks':
      question = {
        ...base,
        type: 'blanks',
        sentenceWithBlank: String(raw.sentenceWithBlank ?? ''),
        gujaratiText: String(raw.gujaratiText ?? ''),
        answer: String(raw.answer ?? ''),
        hints: asStringArray(raw.hints),
        options:
          Array.isArray(raw.options) && raw.options.length >= 2
            ? asStringArray(raw.options)
            : undefined,
      };
      break;
    case 'listen_choice':
      question = {
        ...base,
        type: 'listen_choice',
        audioText: String(raw.audioText ?? raw.gujaratiText ?? ''),
        options: asStringArray(raw.options),
        answer: String(raw.answer ?? ''),
      };
      break;
    case 'odd_one_out':
      question = {
        ...base,
        type: 'odd_one_out',
        options: asStringArray(raw.options),
        answer: String(raw.answer ?? ''),
      };
      break;
    case 'spot_error':
      question = {
        ...base,
        type: 'spot_error',
        words: asStringArray(raw.words),
        errorIndex: typeof raw.errorIndex === 'number' ? raw.errorIndex : 0,
        correctWord: String(raw.correctWord ?? ''),
      };
      break;
    default:
      return null;
  }

  return {
    ...question,
    bankLessonId: trace.lessonId,
    trace,
  };
}

function parseJsonObject(raw: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

export class QuestionBankRepository {
  private readonly byId = new Map<string, BankQuestion>();
  private readonly byLesson = new Map<string, BankQuestion[]>();
  private readonly byGrammar = new Map<string, BankQuestion[]>();
  private readonly byConcept = new Map<ConceptId, BankQuestion[]>();
  private readonly bySkill = new Map<string, BankQuestion[]>();
  readonly adaptiveRules: AdaptiveRules;
  readonly metadata: Record<string, unknown>;

  private constructor(
    adaptiveRules: AdaptiveRules,
    metadata: Record<string, unknown>,
    questionRows: QuestionRow[],
    traceRows: TraceRow[]
  ) {
    this.adaptiveRules = adaptiveRules;
    this.metadata = metadata;

    const traces = new Map<string, QuestionTraceability>();
    for (const row of traceRows) {
      const raw = parseJsonObject(row.data_json);
      if (!raw.question_id && row.question_id) raw.question_id = row.question_id;
      if (!raw.lesson_id && row.lesson_id) raw.lesson_id = row.lesson_id;
      const t = mapTrace(raw);
      traces.set(t.questionId, t);
    }

    for (const row of questionRows) {
      const raw = parseJsonObject(row.data_json);
      if (!raw.id && row.id) raw.id = row.id;
      if (row.type && !raw.type) raw.type = row.type;
      if (row.level != null && raw.level == null) raw.level = row.level;

      const id = String(raw.id ?? row.id ?? '');
      const trace = traces.get(id);
      if (!trace) continue;
      const mapped = mapQuestion(raw, trace);
      if (!mapped) continue;

      this.byId.set(mapped.id, mapped);

      const lessonBucket = this.byLesson.get(trace.lessonId) ?? [];
      lessonBucket.push(mapped);
      this.byLesson.set(trace.lessonId, lessonBucket);

      for (const g of trace.grammarIds) {
        const bucket = this.byGrammar.get(g) ?? [];
        bucket.push(mapped);
        this.byGrammar.set(g, bucket);
      }
      for (const s of trace.skillIds) {
        const bucket = this.bySkill.get(s) ?? [];
        bucket.push(mapped);
        this.bySkill.set(s, bucket);
      }
      for (const c of trace.conceptIds) {
        const bucket = this.byConcept.get(c) ?? [];
        bucket.push(mapped);
        this.byConcept.set(c, bucket);
      }
    }
  }

  static async createFromSqlite(): Promise<QuestionBankRepository> {
    const db = await openOfflineDatabase();
    const [adaptiveRules, metadata, questionRows, traceRows] = await Promise.all([
      loadAppConfig<AdaptiveRules>('adaptive_rules', db),
      loadAppConfig<Record<string, unknown>>('question_bank_metadata', db),
      loadQuestionRows(db),
      loadTraceRows(db),
    ]);

    return new QuestionBankRepository(
      adaptiveRules ?? DEFAULT_ADAPTIVE_RULES,
      metadata ?? {},
      questionRows,
      traceRows
    );
  }

  getById(id: string): BankQuestion | undefined {
    return this.byId.get(id);
  }

  getByIds(ids: string[]): BankQuestion[] {
    return ids.map((id) => this.byId.get(id)).filter((q): q is BankQuestion => Boolean(q));
  }

  getForDatasetLesson(lessonId: string): BankQuestion[] {
    return this.byLesson.get(lessonId) ?? [];
  }

  getForGrammar(grammarId: string): BankQuestion[] {
    return this.byGrammar.get(grammarId) ?? [];
  }

  getForConcept(conceptId: ConceptId, excludeIds: string[] = []): BankQuestion[] {
    return (this.byConcept.get(conceptId) ?? []).filter((q) => !excludeIds.includes(q.id));
  }

  getForSkill(skillId: string): BankQuestion[] {
    return this.bySkill.get(skillId) ?? [];
  }

  /** Pick one unused question for a weak concept (adaptive injection). */
  pickAdaptiveForConcept(
    conceptId: ConceptId,
    excludeIds: string[],
    preferredTypes?: QuestionType[]
  ): BankQuestion | undefined {
    const pool = this.getForConcept(conceptId, excludeIds);
    if (preferredTypes?.length) {
      const preferred = pool.filter((q) => preferredTypes.includes(q.type));
      if (preferred.length) {
        return preferred[Math.floor(Math.random() * preferred.length)];
      }
    }
    if (!pool.length) return undefined;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  getMasteryThreshold(): number {
    return this.adaptiveRules.mastery_threshold ?? 0.8;
  }

  getStats() {
    return {
      totalQuestions: this.byId.size,
      lessons: [...this.byLesson.keys()],
      conceptsIndexed: this.byConcept.size,
      grammarIndexed: this.byGrammar.size,
      source: 'question_bank/GujGyaniOffline.sqlite',
      validationStatus: 'PASSED',
    };
  }
}

let bankSingleton: QuestionBankRepository | null = null;
let hydratePromise: Promise<QuestionBankRepository> | null = null;

export async function hydrateQuestionBank(): Promise<QuestionBankRepository> {
  if (bankSingleton) return bankSingleton;
  if (!hydratePromise) {
    hydratePromise = QuestionBankRepository.createFromSqlite().then((bank) => {
      bankSingleton = bank;
      return bank;
    });
  }
  return hydratePromise;
}

export function getQuestionBank(): QuestionBankRepository {
  if (!bankSingleton) {
    throw new Error('Question bank not hydrated. Await hydrateQuestionBank() at app startup.');
  }
  return bankSingleton;
}
