/**
 * Learner progress — AsyncStorage-backed with gems and daily goal.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  type LevelState,
  type SkillKey,
  type SkillScores,
  ALL_SKILLS,
  applyLevelUp,
  checkLevelUp,
  getBand,
  initLevelState,
} from './adaptiveEngine';
import { awardXP, computeStreakUpdate, getXPLevel } from './gamification';

export type LevelStatus = 'completed' | 'current' | 'available' | 'locked';

export const PROGRESS_STORAGE_KEY = 'gujgyani.progress.v1';
const STORAGE_KEY = PROGRESS_STORAGE_KEY;
export const DAILY_GOAL_QUESTIONS = 5;

type PersistedProgress = {
  pretestDone: boolean;
  pretestMode: 'easy' | 'medium' | 'hard' | 'skip' | null;
  currentLevel: number;
  highestUnlocked: number;
  completedLevels: number[];
  skills: SkillScores;
  totalXP: number;
  streak: number;
  combo: number;
  lastPlayedDate: string;
  totalQuestionsAnswered: number;
  totalCorrect: number;
  gems: number;
  dailyGoalDate: string;
  dailyGoalCount: number;
  sessionsCompleted: number;
};

type ProgressSnapshot = Omit<PersistedProgress, 'completedLevels'> & {
  completedLevels: Set<number>;
  listeners: Array<() => void>;
  hydrated: boolean;
};

const initialSkills = (): SkillScores => ({
  theory: 50,
  sentence: 50,
  translation: 50,
  blanks: 50,
});

function normalizeSkills(raw: Partial<SkillScores> | null | undefined): SkillScores {
  const base = initialSkills();
  if (!raw) return base;
  for (const key of ALL_SKILLS) {
    const value = raw[key];
    if (typeof value === 'number' && Number.isFinite(value)) {
      base[key] = Math.max(0, Math.min(100, value));
    }
  }
  return base;
}

function todayKey() {
  return new Date().toDateString();
}

const state: ProgressSnapshot = {
  pretestDone: false,
  pretestMode: null,
  currentLevel: 1,
  highestUnlocked: 1,
  completedLevels: new Set<number>(),
  skills: initialSkills(),
  totalXP: 0,
  streak: 0,
  combo: 0,
  lastPlayedDate: '',
  totalQuestionsAnswered: 0,
  totalCorrect: 0,
  gems: 0,
  dailyGoalDate: '',
  dailyGoalCount: 0,
  sessionsCompleted: 0,
  listeners: [],
  hydrated: false,
};

function toPersisted(): PersistedProgress {
  return {
    pretestDone: state.pretestDone,
    pretestMode: state.pretestMode,
    currentLevel: state.currentLevel,
    highestUnlocked: state.highestUnlocked,
    completedLevels: [...state.completedLevels],
    skills: { ...state.skills },
    totalXP: state.totalXP,
    streak: state.streak,
    combo: state.combo,
    lastPlayedDate: state.lastPlayedDate,
    totalQuestionsAnswered: state.totalQuestionsAnswered,
    totalCorrect: state.totalCorrect,
    gems: state.gems,
    dailyGoalDate: state.dailyGoalDate,
    dailyGoalCount: state.dailyGoalCount,
    sessionsCompleted: state.sessionsCompleted,
  };
}

function applyPersisted(data: PersistedProgress & { hearts?: number; heartsDate?: string }) {
  state.pretestDone = Boolean(data.pretestDone);
  state.pretestMode = data.pretestMode ?? null;
  state.currentLevel = data.currentLevel ?? 1;
  state.highestUnlocked = data.highestUnlocked ?? 1;
  state.completedLevels = new Set(data.completedLevels ?? []);
  state.skills = normalizeSkills(data.skills);
  state.totalXP = data.totalXP ?? 0;
  state.streak = data.streak ?? 0;
  state.combo = data.combo ?? 0;
  state.lastPlayedDate = data.lastPlayedDate ?? '';
  state.totalQuestionsAnswered = data.totalQuestionsAnswered ?? 0;
  state.totalCorrect = data.totalCorrect ?? 0;
  state.gems = data.gems ?? 0;
  state.dailyGoalDate = data.dailyGoalDate ?? '';
  state.dailyGoalCount = data.dailyGoalCount ?? 0;
  state.sessionsCompleted = data.sessionsCompleted ?? 0;
}

let persistTimer: ReturnType<typeof setTimeout> | null = null;
/** Bumped on reset so in-flight writes re-flush the latest snapshot. */
let writeEpoch = 0;
let writeChain: Promise<void> = Promise.resolve();

async function flushPersist() {
  const epoch = writeEpoch;
  const payload = JSON.stringify(toPersisted());
  try {
    await AsyncStorage.setItem(STORAGE_KEY, payload);
  } catch {
    /* ignore storage failures */
  }
  if (epoch !== writeEpoch) {
    await flushPersist();
  }
}

function enqueuePersist() {
  writeChain = writeChain.then(flushPersist).catch(() => undefined);
  return writeChain;
}

function schedulePersist() {
  if (persistTimer) clearTimeout(persistTimer);
  persistTimer = setTimeout(() => {
    persistTimer = null;
    void enqueuePersist();
  }, 200);
}

export function subscribe(listener: () => void) {
  state.listeners.push(listener);
  return () => {
    state.listeners = state.listeners.filter((l) => l !== listener);
  };
}

function notify() {
  state.listeners.forEach((l) => l());
  if (state.hydrated) schedulePersist();
}

function ensureDailyGoalBucket() {
  const today = todayKey();
  if (state.dailyGoalDate !== today) {
    state.dailyGoalDate = today;
    state.dailyGoalCount = 0;
  }
}

export function isHydrated(): boolean {
  return state.hydrated;
}

export async function hydrateProgress(): Promise<void> {
  if (state.hydrated) return;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedProgress;
      applyPersisted(parsed);
    }
  } catch {
    /* start fresh */
  }
  ensureDailyGoalBucket();
  state.hydrated = true;
  notify();
}

export function hasCompletedPretest(): boolean {
  return state.pretestDone;
}

export function getCurrentLevel(): number {
  return state.currentLevel;
}

export function getHighestUnlocked(): number {
  // Everything is open — treat the full legacy bank as unlocked.
  return 40;
}

export function getSkills(): SkillScores {
  return { ...state.skills };
}

export function getTotalXP(): number {
  return state.totalXP;
}

export function getStreak(): number {
  const today = todayKey();
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  // Streak only counts if the learner played today or yesterday.
  // Missed a day → show 0 until they practice again (then it restarts at 1).
  if (!state.lastPlayedDate) return 0;
  if (state.lastPlayedDate === today || state.lastPlayedDate === yesterday) {
    return state.streak;
  }
  return 0;
}

export function getCombo(): number {
  return state.combo;
}

export function getGems(): number {
  return state.gems;
}

export function getCompletedCount(): number {
  return state.completedLevels.size;
}

export function getSessionsCompleted(): number {
  return state.sessionsCompleted;
}

export function getXPTitle() {
  return getXPLevel(state.totalXP);
}

export function getLearnerBand() {
  return getBand(state.currentLevel);
}

export function getDailyGoal() {
  ensureDailyGoalBucket();
  return {
    count: state.dailyGoalCount,
    target: DAILY_GOAL_QUESTIONS,
    done: state.dailyGoalCount >= DAILY_GOAL_QUESTIONS,
    progress: Math.min(1, state.dailyGoalCount / DAILY_GOAL_QUESTIONS),
  };
}

export function getWeakestSkill(): SkillKey {
  const entries = ALL_SKILLS.map((k) => [k, state.skills[k]] as const);
  entries.sort((a, b) => a[1] - b[1]);
  return entries[0][0];
}

export function createLevelStateForSession(level: number): LevelState {
  const base = initLevelState(level);
  return {
    ...base,
    skills: { ...state.skills },
  };
}

export function getLevelStatus(level: number): LevelStatus {
  if (state.completedLevels.has(level)) return 'completed';
  if (level === state.currentLevel) return 'current';
  // No level locks — every level is playable.
  return 'available';
}

export function skipPretest() {
  state.pretestDone = true;
  state.pretestMode = 'skip';
  state.currentLevel = 1;
  state.highestUnlocked = 1;
  notify();
}

export function completePretest(mode: 'easy' | 'medium' | 'hard', placedLevel: number) {
  const level = Math.min(40, Math.max(1, placedLevel));
  state.pretestDone = true;
  state.pretestMode = mode;
  state.currentLevel = level;
  state.highestUnlocked = level;
  notify();
}

export function recordQuestionResult(correct: boolean): {
  xpEarned: number;
  combo: number;
} {
  ensureDailyGoalBucket();

  if (correct) {
    state.combo += 1;
  } else {
    state.combo = 0;
  }

  const xpEarned = awardXP(correct, state.combo);
  state.totalXP += xpEarned;
  state.totalQuestionsAnswered += 1;
  if (correct) state.totalCorrect += 1;

  state.dailyGoalCount += 1;

  const streakUpdate = computeStreakUpdate(state.streak, state.lastPlayedDate);
  state.streak = streakUpdate.streak;
  state.lastPlayedDate = streakUpdate.lastPlayedDate;

  notify();
  return { xpEarned, combo: state.combo };
}

export type LevelCompletionResult = {
  leveledUp: boolean;
  previousLevel: number;
  nextLevel: number;
  skillsBefore: SkillScores;
  skillsAfter: SkillScores;
  sessionScore: number;
  xpEarned: number;
  gemsEarned: number;
  dailyGoal: ReturnType<typeof getDailyGoal>;
  isPractice: boolean;
};

export function finishLevelSession(
  levelState: LevelState,
  sessionXP: number,
  options?: { practice?: boolean }
): LevelCompletionResult {
  const skillsBefore = { ...state.skills };
  const previousLevel = levelState.currentLevel;
  const isPractice = Boolean(options?.practice);

  state.skills = { ...levelState.skills };

  let leveledUp = false;
  let next = { ...levelState, skills: { ...levelState.skills } };
  let gemsEarned = 0;

  if (!isPractice && checkLevelUp(levelState)) {
    next = applyLevelUp(levelState);
    leveledUp = true;
    state.completedLevels.add(previousLevel);
    state.currentLevel = next.currentLevel;
    state.highestUnlocked = Math.max(state.highestUnlocked, next.currentLevel);
    gemsEarned = 5;
    state.gems += gemsEarned;
  } else if (isPractice) {
    gemsEarned = 2;
    state.gems += gemsEarned;
  }

  state.sessionsCompleted += 1;
  notify();

  return {
    leveledUp,
    previousLevel,
    nextLevel: next.currentLevel,
    skillsBefore,
    skillsAfter: { ...state.skills },
    sessionScore: levelState.score,
    xpEarned: sessionXP,
    gemsEarned,
    dailyGoal: getDailyGoal(),
    isPractice,
  };
}

export async function resetProgress() {
  if (persistTimer) {
    clearTimeout(persistTimer);
    persistTimer = null;
  }

  writeEpoch += 1;

  state.pretestDone = false;
  state.pretestMode = null;
  state.currentLevel = 1;
  state.highestUnlocked = 1;
  state.completedLevels = new Set();
  state.skills = initialSkills();
  state.totalXP = 0;
  state.streak = 0;
  state.combo = 0;
  state.lastPlayedDate = '';
  state.totalQuestionsAnswered = 0;
  state.totalCorrect = 0;
  state.gems = 0;
  state.dailyGoalDate = '';
  state.dailyGoalCount = 0;
  state.sessionsCompleted = 0;

  // Notify UI without the normal debounce — we flush immediately below.
  state.listeners.forEach((l) => l());
  await enqueuePersist();
}

