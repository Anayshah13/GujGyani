/**
 * Lightweight concept mastery — NOT BKT / NOT ML.
 * Uses question_bank adaptive_rules mastery_threshold when available.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import { getQuestionBank } from '@/knowledge/questionBank';
import type { ConceptId } from '@/knowledge/types';

export type ConceptMastery = {
  conceptId: ConceptId;
  score: number; // 0–100
  attempts: number;
  correct: number;
  lastPracticed: string | null;
};

export const MASTERY_STORAGE_KEY = 'gujgyani.conceptMastery.v1';
const DELTA_CORRECT = 12;
const DELTA_WRONG = 10;

type Store = {
  byConcept: Partial<Record<ConceptId, ConceptMastery>>;
  completedCoreLessons: string[];
  completedSpeakPhrases: string[];
  learnerGoal: 'general' | 'student' | 'public_service';
  onboardingComplete: boolean;
};

const state: Store = {
  byConcept: {},
  completedCoreLessons: [],
  completedSpeakPhrases: [],
  learnerGoal: 'student',
  onboardingComplete: false,
};

const listeners: Array<() => void> = [];

/** Bumped on reset so in-flight writes re-flush the latest snapshot. */
let writeEpoch = 0;
let writeChain: Promise<void> = Promise.resolve();
let hydrated = false;

function emit() {
  listeners.forEach((l) => l());
}

function clamp(n: number) {
  return Math.max(0, Math.min(100, n));
}

function snapshot(): Store {
  return {
    byConcept: { ...state.byConcept },
    completedCoreLessons: [...state.completedCoreLessons],
    completedSpeakPhrases: [...state.completedSpeakPhrases],
    learnerGoal: state.learnerGoal,
    onboardingComplete: state.onboardingComplete,
  };
}

function applyStore(data: Partial<Store>) {
  state.byConcept = data.byConcept ?? {};
  state.completedCoreLessons = data.completedCoreLessons ?? [];
  state.completedSpeakPhrases = data.completedSpeakPhrases ?? [];
  state.learnerGoal = data.learnerGoal ?? 'student';
  state.onboardingComplete = Boolean(data.onboardingComplete);
}

async function flushToStorage() {
  const epoch = writeEpoch;
  const payload = JSON.stringify(snapshot());
  try {
    await AsyncStorage.setItem(MASTERY_STORAGE_KEY, payload);
  } catch {
    // ignore
  }
  // A reset (or another mutation) happened while we were writing — write again.
  if (epoch !== writeEpoch) {
    await flushToStorage();
  }
}

function persist() {
  writeChain = writeChain.then(flushToStorage).catch(() => undefined);
  return writeChain;
}

function ensure(conceptId: ConceptId): ConceptMastery {
  const existing = state.byConcept[conceptId];
  if (existing) return existing;
  const created: ConceptMastery = {
    conceptId,
    score: 40,
    attempts: 0,
    correct: 0,
    lastPracticed: null,
  };
  state.byConcept[conceptId] = created;
  return created;
}

export function subscribeMastery(listener: () => void) {
  listeners.push(listener);
  return () => {
    const i = listeners.indexOf(listener);
    if (i >= 0) listeners.splice(i, 1);
  };
}

export async function hydrateMastery(): Promise<void> {
  if (hydrated) return;
  try {
    const raw = await AsyncStorage.getItem(MASTERY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Store;
      applyStore(parsed);
    }
  } catch {
    // ignore corrupt storage
  }
  hydrated = true;
  emit();
}

export function recordConceptResult(conceptId: ConceptId, correct: boolean): ConceptMastery {
  const m = ensure(conceptId);
  m.attempts += 1;
  if (correct) {
    m.correct += 1;
    m.score = clamp(m.score + DELTA_CORRECT);
  } else {
    m.score = clamp(m.score - DELTA_WRONG);
  }
  m.lastPracticed = new Date().toISOString();
  state.byConcept[conceptId] = m;
  void persist();
  emit();
  return { ...m };
}

export function getConceptMastery(conceptId: ConceptId): ConceptMastery {
  return { ...ensure(conceptId) };
}

export function getWeakConcepts(limit = 3): ConceptMastery[] {
  const threshold = Math.round((getQuestionBank().getMasteryThreshold() ?? 0.8) * 100);
  return Object.values(state.byConcept)
    .filter((m): m is ConceptMastery => Boolean(m))
    .filter((m) => m.attempts > 0 && m.score < threshold)
    .sort((a, b) => a.score - b.score)
    .slice(0, limit);
}

export function getWeakestConcept(): ConceptId | null {
  return getWeakConcepts(1)[0]?.conceptId ?? null;
}

export function markCoreLessonComplete(lessonId: string) {
  if (!state.completedCoreLessons.includes(lessonId)) {
    state.completedCoreLessons = [...state.completedCoreLessons, lessonId];
    void persist();
    emit();
  }
}

export function getCompletedCoreLessons(): Set<string> {
  return new Set(state.completedCoreLessons);
}

export function isCoreLessonComplete(lessonId: string): boolean {
  return state.completedCoreLessons.includes(lessonId);
}

export function markSpeakPhraseComplete(phraseId: string) {
  if (!state.completedSpeakPhrases.includes(phraseId)) {
    state.completedSpeakPhrases = [...state.completedSpeakPhrases, phraseId];
    void persist();
    emit();
  }
}

export function getCompletedSpeakPhrases(): Set<string> {
  return new Set(state.completedSpeakPhrases);
}

export function getCompletedSpeakCount(): number {
  return state.completedSpeakPhrases.length;
}

export function getLearnerGoal() {
  return state.learnerGoal;
}

export function setLearnerGoal(goal: Store['learnerGoal']) {
  state.learnerGoal = goal;
  void persist();
  emit();
}

export async function resetMastery() {
  writeEpoch += 1;
  state.byConcept = {};
  state.completedCoreLessons = [];
  state.completedSpeakPhrases = [];
  state.learnerGoal = 'student';
  state.onboardingComplete = false;
  emit();
  await persist();
}
