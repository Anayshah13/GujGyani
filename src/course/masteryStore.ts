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

const STORAGE_KEY = 'gujgyani.conceptMastery.v1';
const DELTA_CORRECT = 12;
const DELTA_WRONG = 10;

type Store = {
  byConcept: Partial<Record<ConceptId, ConceptMastery>>;
  completedCoreLessons: string[];
  learnerGoal: 'general' | 'student' | 'public_service';
  onboardingComplete: boolean;
};

const state: Store = {
  byConcept: {},
  completedCoreLessons: [],
  learnerGoal: 'student',
  onboardingComplete: false,
};

const listeners: Array<() => void> = [];

function emit() {
  listeners.forEach((l) => l());
}

function clamp(n: number) {
  return Math.max(0, Math.min(100, n));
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
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Store;
    state.byConcept = parsed.byConcept ?? {};
    state.completedCoreLessons = parsed.completedCoreLessons ?? [];
    state.learnerGoal = parsed.learnerGoal ?? 'student';
    state.onboardingComplete = Boolean(parsed.onboardingComplete);
    emit();
  } catch {
    // ignore corrupt storage
  }
}

async function persist() {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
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

export function getLearnerGoal() {
  return state.learnerGoal;
}

export function setLearnerGoal(goal: Store['learnerGoal']) {
  state.learnerGoal = goal;
  void persist();
  emit();
}
