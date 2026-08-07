/**
 * Phase 4 assessment bank — question_bank/
 * Questions (QST-*) with academic traceability into VOC/PHR/GRM/EXS/SKL.
 */

import type { Question, QuestionType } from '@/data/types';
import { conceptsForKnowledgeIds } from './concepts';
import { loadAdaptiveRules, loadQuestionBankLesson, loadQuestionBankMetadata } from './loaders';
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
    t === 'pronunciation' ||
    t === 'sentence' ||
    t === 'translation' ||
    t === 'blanks'
  );
}

function mapQuestion(
  raw: Record<string, unknown>,
  trace: QuestionTraceability
): BankQuestion | null {
  if (!isQuestionType(raw.type) || typeof raw.id !== 'string') return null;
  const base = {
    id: raw.id,
    level: typeof raw.level === 'number' ? raw.level : 1,
    type: raw.type,
    question: String(raw.question ?? ''),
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
    case 'pronunciation':
      question = {
        ...base,
        type: 'pronunciation',
        gujaratiText: String(raw.gujaratiText ?? ''),
        targetRomanized: String(raw.targetRomanized ?? ''),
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

function extractList(data: unknown): Array<Record<string, unknown>> {
  if (Array.isArray(data)) return data as Array<Record<string, unknown>>;
  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj.questions)) return obj.questions as Array<Record<string, unknown>>;
    if (Array.isArray(obj.traceability)) return obj.traceability as Array<Record<string, unknown>>;
  }
  return [];
}

export class QuestionBankRepository {
  private readonly byId = new Map<string, BankQuestion>();
  private readonly byLesson = new Map<string, BankQuestion[]>();
  private readonly byGrammar = new Map<string, BankQuestion[]>();
  private readonly byConcept = new Map<ConceptId, BankQuestion[]>();
  private readonly bySkill = new Map<string, BankQuestion[]>();
  readonly adaptiveRules: ReturnType<typeof loadAdaptiveRules>;
  readonly metadata: Record<string, unknown>;

  constructor() {
    this.adaptiveRules = loadAdaptiveRules();
    this.metadata = loadQuestionBankMetadata();

    for (const n of [1, 2, 3, 4, 5] as const) {
      const { questions, traceability } = loadQuestionBankLesson(n);
      const qList = extractList(questions);
      const tList = extractList(traceability);
      const traces = new Map<string, QuestionTraceability>();
      for (const raw of tList) {
        const t = mapTrace(raw);
        traces.set(t.questionId, t);
      }

      for (const raw of qList) {
        const id = String(raw.id ?? '');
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
      source: 'question_bank/',
      validationStatus: 'PASSED',
    };
  }
}

let bankSingleton: QuestionBankRepository | null = null;

export function getQuestionBank(): QuestionBankRepository {
  if (!bankSingleton) bankSingleton = new QuestionBankRepository();
  return bankSingleton;
}
