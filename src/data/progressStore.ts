/**
 * In-memory learner progress. Resets on app restart.
 * AsyncStorage persistence will land in a later iteration.
 */

import {
  type LevelState,
  type SkillScores,
  applyLevelUp,
  checkLevelUp,
  getBand,
  initLevelState,
} from './adaptiveEngine';
import { awardXP, computeStreakUpdate, getXPLevel } from './gamification';

export type LevelStatus = 'completed' | 'current' | 'available' | 'locked';

type ProgressSnapshot = {
  pretestDone: boolean;
  pretestMode: 'easy' | 'medium' | 'hard' | 'skip' | null;
  currentLevel: number;
  highestUnlocked: number;
  completedLevels: Set<number>;
  skills: SkillScores;
  totalXP: number;
  streak: number;
  combo: number;
  lastPlayedDate: string;
  totalQuestionsAnswered: number;
  totalCorrect: number;
  listeners: Array<() => void>;
};

const initialSkills = (): SkillScores => ({
  theory: 50,
  pronunciation: 50,
  sentence: 50,
  translation: 50,
  blanks: 50,
});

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
  listeners: [],
};

export function subscribe(listener: () => void) {
  state.listeners.push(listener);
  return () => {
    state.listeners = state.listeners.filter((l) => l !== listener);
  };
}

function notify() {
  state.listeners.forEach((l) => l());
}

export function hasCompletedPretest(): boolean {
  return state.pretestDone;
}

export function getCurrentLevel(): number {
  return state.currentLevel;
}

export function getHighestUnlocked(): number {
  return state.highestUnlocked;
}

export function getSkills(): SkillScores {
  return { ...state.skills };
}

export function getTotalXP(): number {
  return state.totalXP;
}

export function getStreak(): number {
  return state.streak;
}

export function getCombo(): number {
  return state.combo;
}

export function getCompletedCount(): number {
  return state.completedLevels.size;
}

export function getXPTitle() {
  return getXPLevel(state.totalXP);
}

export function getLearnerBand() {
  return getBand(state.currentLevel);
}

/** Build a LevelState seed for a quiz session at a given level. */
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
  if (level <= state.highestUnlocked) return 'available';
  return 'locked';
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

/** Record one answered question for XP / combo / totals. */
export function recordQuestionResult(correct: boolean): { xpEarned: number; combo: number } {
  if (correct) {
    state.combo += 1;
  } else {
    state.combo = 0;
  }
  const xpEarned = awardXP(correct, state.combo);
  state.totalXP += xpEarned;
  state.totalQuestionsAnswered += 1;
  if (correct) state.totalCorrect += 1;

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
};

/**
 * Apply end-of-level adaptive state: sync skills, maybe level up, unlock next.
 */
export function finishLevelSession(
  levelState: LevelState,
  sessionXP: number
): LevelCompletionResult {
  const skillsBefore = { ...state.skills };
  const previousLevel = levelState.currentLevel;

  state.skills = { ...levelState.skills };

  let leveledUp = false;
  let next = { ...levelState, skills: { ...levelState.skills } };

  if (checkLevelUp(levelState)) {
    next = applyLevelUp(levelState);
    leveledUp = true;
    state.completedLevels.add(previousLevel);
    state.currentLevel = next.currentLevel;
    state.highestUnlocked = Math.max(state.highestUnlocked, next.currentLevel);
  }

  notify();

  return {
    leveledUp,
    previousLevel,
    nextLevel: next.currentLevel,
    skillsBefore,
    skillsAfter: { ...state.skills },
    sessionScore: levelState.score,
    xpEarned: sessionXP,
  };
}

/** Dev/helper: reset in-memory progress. */
export function resetProgress() {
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
  notify();
}
