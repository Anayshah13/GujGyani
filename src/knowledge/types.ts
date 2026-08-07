/**
 * Application-facing knowledge types.
 * Canonical source: data/phase3 (pipeline stage 3c).
 * Provenance categories must not be collapsed.
 */

export type ProvenanceKind =
  | 'source-attested'
  | 'derived-pedagogical'
  | 'llm-generated'
  | 'unknown';

export type ConfidenceLevel = 'high' | 'medium' | 'low' | string;

export type EntityType =
  | 'vocabulary'
  | 'phrase'
  | 'grammar'
  | 'example'
  | 'dialogue'
  | 'reading'
  | 'cultural_note'
  | 'skill'
  | 'lesson';

export type Provenance = {
  kind: ProvenanceKind;
  source?: string | null;
  sourceReference?: string | null;
  sourceId?: string | null;
  confidence?: ConfidenceLevel | null;
  needsReview?: boolean;
  reviewReason?: string | null;
  originalEntityId: string;
};

export type KnowledgeEntityBase = {
  id: string;
  entityType: EntityType;
  provenance: Provenance;
  gujarati?: string;
  english?: string;
  transliteration?: string;
  aliases?: string[];
  searchKeywords?: string[];
  topicTags?: string[];
  skillIds?: string[];
  grammarIds?: string[];
  difficulty?: number;
  cefr?: string;
  teaches?: string[];
  requires?: string[];
  unlocks?: string[];
  retrievalSummaryShort?: string;
  retrievalSummaryLong?: string;
};

export type VocabularyEntity = KnowledgeEntityBase & {
  entityType: 'vocabulary';
  gender?: string | null;
  partOfSpeech?: string | null;
};

export type PhraseEntity = KnowledgeEntityBase & {
  entityType: 'phrase';
};

export type GrammarEntity = KnowledgeEntityBase & {
  entityType: 'grammar';
  title: string;
  explanation?: string;
  grammarRule?: string;
  commonMistakes?: string[];
  textbookExamples?: Array<{
    refId?: string;
    gujarati: string;
    english: string;
    transliteration?: string;
    source?: string;
    sourceReference?: string;
  }>;
  correctionExamples?: Array<{
    incorrect: string;
    correct: string;
    explanation: string;
  }>;
  derivedExamples?: Array<{
    gujarati: string;
    english: string;
    source?: string;
    confidence?: string;
    needsReview?: boolean;
  }>;
};

export type ExampleEntity = KnowledgeEntityBase & {
  entityType: 'example';
  vocabularyIds?: string[];
  phraseIds?: string[];
};

export type DialogueEntity = KnowledgeEntityBase & {
  entityType: 'dialogue';
  title: string;
  lessonId?: string;
  lines?: unknown[];
};

export type ReadingEntity = KnowledgeEntityBase & {
  entityType: 'reading';
  title: string;
  lessonId?: string;
};

export type CulturalNoteEntity = KnowledgeEntityBase & {
  entityType: 'cultural_note';
  title: string;
  lessonId?: string;
};

export type SkillEntity = KnowledgeEntityBase & {
  entityType: 'skill';
  name: string;
  level?: string;
};

export type DatasetLessonEntity = KnowledgeEntityBase & {
  entityType: 'lesson';
  title: string;
  lessonNumber?: number;
  vocabularyIds?: string[];
  phraseIds?: string[];
  grammarIds?: string[];
};

export type KnowledgeEntity =
  | VocabularyEntity
  | PhraseEntity
  | GrammarEntity
  | ExampleEntity
  | DialogueEntity
  | ReadingEntity
  | CulturalNoteEntity
  | SkillEntity
  | DatasetLessonEntity;

export type CompetencyKey =
  | 'vocabulary'
  | 'grammar'
  | 'reading'
  | 'listening'
  | 'speaking'
  | 'translation'
  | 'conversation';

/** Concept IDs used by mastery + adaptive practice (stable app-level IDs). */
export type ConceptId =
  | 'vocabulary.greetings'
  | 'vocabulary.family'
  | 'vocabulary.numbers'
  | 'vocabulary.time'
  | 'vocabulary.places'
  | 'vocabulary.objects'
  | 'vocabulary.food'
  | 'grammar.pronouns'
  | 'grammar.copula_present'
  | 'grammar.gender_nouns'
  | 'grammar.gender_agreement'
  | 'grammar.possession'
  | 'grammar.word_order'
  | 'grammar.present_tense'
  | 'grammar.questions'
  | 'grammar.negation'
  | 'grammar.commands'
  | 'grammar.needs'
  | 'grammar.past_tense'
  | 'grammar.future_tense'
  | 'conversation.greetings'
  | 'conversation.everyday'

export type ConceptDefinition = {
  id: ConceptId;
  label: string;
  competency: CompetencyKey;
  /** Linked canonical knowledge entity IDs (GRM-/VOC-/SKL-…). */
  knowledgeIds: string[];
};
