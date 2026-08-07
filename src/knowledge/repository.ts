import { buildProvenance } from './provenance';
import {
  loadPhase3CulturalNotes,
  loadPhase3Dialogues,
  loadPhase3Examples,
  loadPhase3Grammar,
  loadPhase3Lessons,
  loadPhase3Phrases,
  loadPhase3Reading,
  loadPhase3Skills,
  loadPhase3Vocabulary,
} from './loaders';
import type {
  CulturalNoteEntity,
  DatasetLessonEntity,
  DialogueEntity,
  ExampleEntity,
  GrammarEntity,
  KnowledgeEntity,
  PhraseEntity,
  ReadingEntity,
  SkillEntity,
  VocabularyEntity,
} from './types';

function asString(v: unknown): string | undefined {
  return typeof v === 'string' ? v : undefined;
}

function asStringArray(v: unknown): string[] | undefined {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : undefined;
}

function asNumber(v: unknown): number | undefined {
  return typeof v === 'number' ? v : undefined;
}

function mapVocab(raw: Record<string, unknown>): VocabularyEntity {
  const id = String(raw.vocabulary_id);
  return {
    id,
    entityType: 'vocabulary',
    gujarati: asString(raw.gujarati),
    english: asString(raw.english),
    transliteration: asString(raw.transliteration_iso) ?? asString(raw.transliteration),
    aliases: asStringArray(raw.aliases),
    searchKeywords: asStringArray(raw.search_keywords),
    grammarIds: asStringArray(raw.grammar_ids),
    skillIds: asStringArray(raw.skills),
    difficulty: asNumber(raw.difficulty),
    cefr: asString(raw.cefr_estimate),
    teaches: asStringArray(raw.teaches),
    requires: asStringArray(raw.requires),
    unlocks: asStringArray(raw.unlocks),
    retrievalSummaryShort: asString(raw.retrieval_summary_short),
    retrievalSummaryLong: asString(raw.retrieval_summary_long),
    gender: (raw.gender as string | null) ?? null,
    partOfSpeech: asString(raw.part_of_speech) ?? null,
    provenance: buildProvenance(id, {
      source: asString(raw.source),
      source_reference: asString(raw.source_reference),
      confidence: asString(raw.confidence),
      needs_review: Boolean(raw.needs_review),
      review_reason: asString(raw.review_reason),
    }),
  };
}

function mapPhrase(raw: Record<string, unknown>): PhraseEntity {
  const id = String(raw.phrase_id);
  return {
    id,
    entityType: 'phrase',
    gujarati: asString(raw.gujarati),
    english: asString(raw.english),
    transliteration: asString(raw.transliteration_iso) ?? asString(raw.transliteration),
    aliases: asStringArray(raw.aliases),
    searchKeywords: asStringArray(raw.search_keywords),
    grammarIds: asStringArray(raw.grammar_ids),
    difficulty: asNumber(raw.difficulty),
    cefr: asString(raw.cefr_estimate),
    teaches: asStringArray(raw.teaches),
    requires: asStringArray(raw.requires),
    unlocks: asStringArray(raw.unlocks),
    retrievalSummaryShort: asString(raw.retrieval_summary_short),
    retrievalSummaryLong: asString(raw.retrieval_summary_long),
    provenance: buildProvenance(id, {
      source: asString(raw.source),
      source_reference: asString(raw.source_reference),
      confidence: asString(raw.confidence),
      needs_review: Boolean(raw.needs_review),
      review_reason: asString(raw.review_reason),
    }),
  };
}

function mapGrammar(raw: Record<string, unknown>): GrammarEntity {
  const id = String(raw.grammar_id);
  const textbookExamples = Array.isArray(raw.textbook_examples)
    ? raw.textbook_examples.map((ex: Record<string, unknown>) => ({
        refId: asString(ex.ref_id),
        gujarati: String(ex.gujarati ?? ''),
        english: String(ex.english ?? ''),
        transliteration: asString(ex.transliteration_iso),
        source: asString(ex.source),
        sourceReference: asString(ex.source_reference),
      }))
    : [];
  const correctionExamples = Array.isArray(raw.correction_examples)
    ? raw.correction_examples.map((ex: Record<string, unknown>) => ({
        incorrect: String(ex.incorrect ?? ''),
        correct: String(ex.correct ?? ''),
        explanation: String(ex.explanation ?? ''),
      }))
    : [];
  const derivedExamples = Array.isArray(raw.derived_examples)
    ? raw.derived_examples.map((ex: Record<string, unknown>) => ({
        gujarati: String(ex.gujarati ?? ''),
        english: String(ex.english ?? ''),
        source: asString(ex.source),
        confidence: asString(ex.confidence),
        needsReview: Boolean(ex.needs_review),
      }))
    : [];
  const commonMistakes = Array.isArray(raw.common_mistakes)
    ? raw.common_mistakes.map(String)
    : [];

  return {
    id,
    entityType: 'grammar',
    title: String(raw.title ?? id),
    gujarati: undefined,
    english: asString(raw.explanation),
    explanation: asString(raw.explanation),
    grammarRule: asString(raw.grammar_rule),
    commonMistakes,
    textbookExamples,
    correctionExamples,
    derivedExamples,
    aliases: asStringArray(raw.aliases),
    searchKeywords: asStringArray(raw.search_keywords) ?? asStringArray(raw.keywords),
    skillIds: asStringArray(raw.skills),
    difficulty: asNumber(raw.difficulty),
    cefr: asString(raw.cefr_estimate),
    teaches: asStringArray(raw.teaches),
    requires: asStringArray(raw.requires),
    unlocks: asStringArray(raw.unlocks),
    retrievalSummaryShort: asString(raw.retrieval_summary_short),
    retrievalSummaryLong: asString(raw.retrieval_summary_long),
    provenance: buildProvenance(id, {
      source: asString(raw.source),
      source_reference: asString(raw.source_reference),
      confidence: asString(raw.confidence),
      needs_review: Boolean(raw.needs_review),
      review_reason: asString(raw.review_reason),
    }),
  };
}

function mapExample(raw: Record<string, unknown>): ExampleEntity {
  const id = String(raw.example_id);
  return {
    id,
    entityType: 'example',
    gujarati: asString(raw.gujarati),
    english: asString(raw.english),
    transliteration: asString(raw.transliteration_iso),
    aliases: asStringArray(raw.aliases),
    searchKeywords: asStringArray(raw.search_keywords),
    grammarIds: asStringArray(raw.grammar_ids),
    vocabularyIds: asStringArray(raw.vocabulary_ids),
    phraseIds: asStringArray(raw.phrase_ids),
    difficulty: asNumber(raw.difficulty),
    cefr: asString(raw.cefr_estimate),
    teaches: asStringArray(raw.teaches),
    requires: asStringArray(raw.requires),
    unlocks: asStringArray(raw.unlocks),
    retrievalSummaryShort: asString(raw.retrieval_summary_short),
    retrievalSummaryLong: asString(raw.retrieval_summary_long),
    provenance: buildProvenance(id, {
      source: asString(raw.source),
      source_reference: asString(raw.source_reference),
      confidence: asString(raw.confidence),
      needs_review: Boolean(raw.needs_review),
      review_reason: asString(raw.review_reason),
    }),
  };
}

function mapDialogue(raw: Record<string, unknown>): DialogueEntity {
  const id = String(raw.dialogue_id);
  return {
    id,
    entityType: 'dialogue',
    title: String(raw.title ?? id),
    lessonId: asString(raw.lesson_id),
    lines: Array.isArray(raw.lines) ? raw.lines : undefined,
    gujarati: asString(raw.title_gujarati),
    english: asString(raw.title_english),
    searchKeywords: asStringArray(raw.search_keywords),
    teaches: asStringArray(raw.teaches),
    requires: asStringArray(raw.requires),
    unlocks: asStringArray(raw.unlocks),
    retrievalSummaryShort: asString(raw.retrieval_summary_short),
    provenance: buildProvenance(id, {
      source: asString(raw.source),
      source_reference: asString(raw.source_reference),
      confidence: asString(raw.confidence),
      needs_review: Boolean(raw.needs_review),
      review_reason: asString(raw.review_reason),
    }),
  };
}

function mapReading(raw: Record<string, unknown>): ReadingEntity {
  const id = String(raw.reading_id);
  return {
    id,
    entityType: 'reading',
    title: String(raw.title ?? id),
    lessonId: asString(raw.lesson_id),
    gujarati: asString(raw.title_gujarati),
    english: asString(raw.title_english),
    searchKeywords: asStringArray(raw.search_keywords),
    difficulty: asNumber(raw.difficulty),
    cefr: asString(raw.cefr_estimate),
    teaches: asStringArray(raw.teaches),
    requires: asStringArray(raw.requires),
    unlocks: asStringArray(raw.unlocks),
    retrievalSummaryShort: asString(raw.retrieval_summary_short),
    provenance: buildProvenance(id, {
      source: asString(raw.source),
      source_reference: asString(raw.source_reference),
      confidence: asString(raw.confidence),
      needs_review: Boolean(raw.needs_review),
      review_reason: asString(raw.review_reason),
    }),
  };
}

function mapCultural(raw: Record<string, unknown>): CulturalNoteEntity {
  const id = String(raw.cultural_note_id);
  return {
    id,
    entityType: 'cultural_note',
    title: String(raw.title ?? id),
    lessonId: asString(raw.lesson_id),
    english: asString(raw.body) ?? asString(raw.summary),
    searchKeywords: asStringArray(raw.search_keywords),
    teaches: asStringArray(raw.teaches),
    requires: asStringArray(raw.requires),
    unlocks: asStringArray(raw.unlocks),
    retrievalSummaryShort: asString(raw.retrieval_summary_short),
    provenance: buildProvenance(id, {
      source: asString(raw.source),
      source_reference: asString(raw.source_reference),
      confidence: asString(raw.confidence),
      needs_review: Boolean(raw.needs_review),
      review_reason: asString(raw.review_reason),
    }),
  };
}

function mapSkill(raw: Record<string, unknown>): SkillEntity {
  const id = String(raw.skill_id);
  return {
    id,
    entityType: 'skill',
    name: String(raw.name ?? id),
    level: asString(raw.level),
    english: asString(raw.description),
    teaches: asStringArray(raw.teaches),
    requires: asStringArray(raw.requires),
    unlocks: asStringArray(raw.unlocks),
    provenance: buildProvenance(id, {
      source: asString(raw.source),
      source_reference: asString(raw.source_reference),
      confidence: asString(raw.confidence),
      needs_review: Boolean(raw.needs_review),
      review_reason: asString(raw.review_reason),
    }),
  };
}

function mapLesson(raw: Record<string, unknown>): DatasetLessonEntity {
  const id = String(raw.lesson_id);
  return {
    id,
    entityType: 'lesson',
    title: String(raw.title ?? id),
    lessonNumber: asNumber(raw.lesson_number),
    gujarati: asString(raw.title_gujarati),
    english: asString(raw.title_english),
    vocabularyIds: asStringArray(raw.vocabulary_ids),
    phraseIds: asStringArray(raw.phrase_ids),
    grammarIds: asStringArray(raw.grammar_ids),
    difficulty: asNumber(raw.difficulty),
    cefr: asString(raw.cefr_estimate),
    teaches: asStringArray(raw.teaches),
    requires: asStringArray(raw.requires),
    unlocks: asStringArray(raw.unlocks),
    provenance: buildProvenance(id, {
      source: 'textbook',
      source_reference: asString(raw.source_reference) ?? 'Teach Yourself Gujarati',
      confidence: 'high',
      needs_review: Boolean(raw.needs_review),
      review_reason: asString(raw.review_reason),
    }),
  };
}

/**
 * Single application-facing knowledge API.
 * Runtime reads ONLY data/phase3 — not phase1/phase2 duplicates.
 */
export class KnowledgeRepository {
  private readonly byId = new Map<string, KnowledgeEntity>();
  private readonly vocabulary: VocabularyEntity[];
  private readonly phrases: PhraseEntity[];
  private readonly grammar: GrammarEntity[];
  private readonly examples: ExampleEntity[];
  private readonly dialogues: DialogueEntity[];
  private readonly readings: ReadingEntity[];
  private readonly culturalNotes: CulturalNoteEntity[];
  private readonly skills: SkillEntity[];
  private readonly lessons: DatasetLessonEntity[];

  constructor() {
    this.vocabulary = loadPhase3Vocabulary().vocabulary.map(mapVocab);
    this.phrases = loadPhase3Phrases().phrases.map(mapPhrase);
    this.grammar = loadPhase3Grammar().grammar.map(mapGrammar);
    this.examples = loadPhase3Examples().examples.map(mapExample);
    this.dialogues = loadPhase3Dialogues().dialogues.map(mapDialogue);
    this.readings = loadPhase3Reading().reading.map(mapReading);
    this.culturalNotes = loadPhase3CulturalNotes().cultural_notes.map(mapCultural);
    this.skills = loadPhase3Skills().skills.map(mapSkill);
    this.lessons = loadPhase3Lessons().lessons.map(mapLesson);

    for (const entity of [
      ...this.vocabulary,
      ...this.phrases,
      ...this.grammar,
      ...this.examples,
      ...this.dialogues,
      ...this.readings,
      ...this.culturalNotes,
      ...this.skills,
      ...this.lessons,
    ]) {
      this.byId.set(entity.id, entity);
    }
  }

  getEntityById(id: string): KnowledgeEntity | undefined {
    return this.byId.get(id);
  }

  getVocabularyById(id: string): VocabularyEntity | undefined {
    const e = this.byId.get(id);
    return e?.entityType === 'vocabulary' ? e : undefined;
  }

  getPhraseById(id: string): PhraseEntity | undefined {
    const e = this.byId.get(id);
    return e?.entityType === 'phrase' ? e : undefined;
  }

  getGrammarById(id: string): GrammarEntity | undefined {
    const e = this.byId.get(id);
    return e?.entityType === 'grammar' ? e : undefined;
  }

  getExampleById(id: string): ExampleEntity | undefined {
    const e = this.byId.get(id);
    return e?.entityType === 'example' ? e : undefined;
  }

  getDialogueById(id: string): DialogueEntity | undefined {
    const e = this.byId.get(id);
    return e?.entityType === 'dialogue' ? e : undefined;
  }

  getReadingById(id: string): ReadingEntity | undefined {
    const e = this.byId.get(id);
    return e?.entityType === 'reading' ? e : undefined;
  }

  getSkillById(id: string): SkillEntity | undefined {
    const e = this.byId.get(id);
    return e?.entityType === 'skill' ? e : undefined;
  }

  getExamplesForConcept(grammarId: string): ExampleEntity[] {
    return this.examples.filter(
      (ex) => ex.grammarIds?.includes(grammarId) || ex.teaches?.includes(grammarId)
    );
  }

  getVocabularyForTopic(topicKeyword: string): VocabularyEntity[] {
    const q = topicKeyword.toLowerCase();
    return this.vocabulary.filter((v) => {
      const hay = [
        v.english,
        v.gujarati,
        ...(v.searchKeywords ?? []),
        ...(v.aliases ?? []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }

  getDialogueForContext(lessonId: string): DialogueEntity[] {
    return this.dialogues.filter((d) => d.lessonId === lessonId);
  }

  getReadingForLevel(maxDifficulty: number): ReadingEntity[] {
    return this.readings.filter((r) => (r.difficulty ?? 99) <= maxDifficulty);
  }

  getPrerequisites(id: string): string[] {
    return this.byId.get(id)?.requires ?? [];
  }

  getUnlocks(id: string): string[] {
    return this.byId.get(id)?.unlocks ?? [];
  }

  searchByKeyword(keyword: string): KnowledgeEntity[] {
    const q = keyword.toLowerCase().trim();
    if (!q) return [];
    const out: KnowledgeEntity[] = [];
    for (const entity of this.byId.values()) {
      const hay = [
        entity.id,
        entity.gujarati,
        entity.english,
        'title' in entity ? (entity as { title?: string }).title : undefined,
        ...(entity.aliases ?? []),
        ...(entity.searchKeywords ?? []),
        entity.retrievalSummaryShort,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (hay.includes(q)) out.push(entity);
    }
    return out;
  }

  getAllVocabulary(): VocabularyEntity[] {
    return this.vocabulary;
  }

  getAllPhrases(): PhraseEntity[] {
    return this.phrases;
  }

  getAllGrammar(): GrammarEntity[] {
    return this.grammar;
  }

  getAllExamples(): ExampleEntity[] {
    return this.examples;
  }

  getAllSkills(): SkillEntity[] {
    return this.skills;
  }

  getDatasetLessons(): DatasetLessonEntity[] {
    return this.lessons;
  }

  getStats() {
    return {
      vocabulary: this.vocabulary.length,
      phrases: this.phrases.length,
      grammar: this.grammar.length,
      examples: this.examples.length,
      dialogues: this.dialogues.length,
      readings: this.readings.length,
      culturalNotes: this.culturalNotes.length,
      skills: this.skills.length,
      lessons: this.lessons.length,
      total: this.byId.size,
      canonicalSource: 'data/phase3',
    };
  }
}

let singleton: KnowledgeRepository | null = null;

export function getKnowledgeRepository(): KnowledgeRepository {
  if (!singleton) singleton = new KnowledgeRepository();
  return singleton;
}
