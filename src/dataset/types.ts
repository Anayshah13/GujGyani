export interface DatasetMetadata {
  schema_version: string;
  dataset: string;
  generated_for: string;
  source_curriculum: string;
  count: number;
  notes: string[];
}

export interface LessonRecord {
  lesson_id: string;
  entity_type: string;
  lesson_number: number;
  sequence: number;
  title: string;
  title_gujarati?: string;
  title_english?: string;
  [key: string]: unknown;
}

export interface LessonsDataset extends DatasetMetadata {
  lessons: LessonRecord[];
}

export interface VocabularyEntry {
  vocabulary_id: string;
  entity_type: string;
  gujarati: string;
  english: string;
  [key: string]: unknown;
}

export interface VocabularyDataset extends DatasetMetadata {
  vocabulary: VocabularyEntry[];
}

export interface PhraseEntry {
  phrase_id: string;
  entity_type: string;
  gujarati: string;
  english: string;
  [key: string]: unknown;
}

export interface PhrasesDataset extends DatasetMetadata {
  phrases: PhraseEntry[];
}

export interface ExampleEntry {
  example_id: string;
  entity_type: string;
  gujarati: string;
  english: string;
  [key: string]: unknown;
}

export interface ExamplesDataset extends DatasetMetadata {
  examples: ExampleEntry[];
}

export interface GrammarEntry {
  grammar_id: string;
  entity_type: string;
  lesson_id: string;
  title: string;
  [key: string]: unknown;
}

export interface GrammarDataset extends DatasetMetadata {
  grammar: GrammarEntry[];
}

export interface DialogueEntry {
  dialogue_id: string;
  entity_type: string;
  lesson_id: string;
  title: string;
  [key: string]: unknown;
}

export interface DialoguesDataset extends DatasetMetadata {
  dialogues: DialogueEntry[];
}

export interface ReadingEntry {
  reading_id: string;
  entity_type: string;
  lesson_id: string;
  title: string;
  [key: string]: unknown;
}

export interface ReadingDataset extends DatasetMetadata {
  reading: ReadingEntry[];
}

export interface CulturalNoteEntry {
  cultural_note_id: string;
  entity_type: string;
  lesson_id: string;
  title: string;
  [key: string]: unknown;
}

export interface CulturalNotesDataset extends DatasetMetadata {
  cultural_notes: CulturalNoteEntry[];
}

export interface SkillEntry {
  skill_id: string;
  entity_type: string;
  name: string;
  level: string;
  [key: string]: unknown;
}

export interface SkillsDataset extends DatasetMetadata {
  skills: SkillEntry[];
}
