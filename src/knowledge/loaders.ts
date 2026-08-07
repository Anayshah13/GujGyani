/**
 * Canonical loaders.
 *
 * Curriculum entities  → data/phase3  (pipeline 3c)
 * Assessment / retrieval → GujGyaniOffline.sqlite (question_bank pipeline)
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
