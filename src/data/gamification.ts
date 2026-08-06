/**
 * Gamification pure helpers — ported from old_website/gujarati-tutor2/lib/gamification.ts
 * Persistence (localStorage / AsyncStorage) deferred to a later iteration.
 * In-memory state lives in progressStore.
 */

export interface GameState {
  xp: number;
  totalXP: number;
  streak: number;
  lastPlayedDate: string;
  sessionsCompleted: number;
  totalQuestionsAnswered: number;
  totalCorrect: number;
  xpHistory: { sessionNumber: number; totalXP: number }[];
}

export const defaultGameState = (): GameState => ({
  xp: 0,
  totalXP: 0,
  streak: 0,
  lastPlayedDate: '',
  sessionsCompleted: 0,
  totalQuestionsAnswered: 0,
  totalCorrect: 0,
  xpHistory: [],
});

/** XP for a correct answer, with combo bonuses matching the web prototype. */
export const awardXP = (correct: boolean, currentStreak: number): number => {
  if (!correct) return 0;
  const bonus = currentStreak >= 5 ? 5 : currentStreak >= 3 ? 2 : 0;
  return 10 + bonus;
};

export const getXPLevel = (
  totalXP: number
): {
  level: number;
  label: string;
  nextAt: number;
  progress: number;
} => {
  const thresholds = [0, 100, 250, 500, 900, 1400, 2000, 2700, 3500, 5000];
  const labels = [
    'Newcomer',
    'Curious',
    'Learner',
    'Student',
    'Scholar',
    'Pundit',
    'Vidwan',
    'Gyani',
    'MahaGyani',
    'Guru',
  ];
  let level = 0;
  for (let i = 0; i < thresholds.length; i++) {
    if (totalXP >= thresholds[i]) level = i;
  }
  const current = thresholds[level];
  const next = thresholds[level + 1] ?? 9999;
  const denom = next - current;
  const progress =
    denom <= 0 ? 100 : Math.round(((totalXP - current) / denom) * 100);
  return {
    level,
    label: labels[level],
    nextAt: next,
    progress: Math.min(100, Math.max(0, progress)),
  };
};

/** Calendar-day streak update (pure — returns new streak + date). */
export const computeStreakUpdate = (
  streak: number,
  lastPlayedDate: string,
  today: string = new Date().toDateString()
): { streak: number; lastPlayedDate: string } => {
  if (lastPlayedDate === today) {
    return { streak, lastPlayedDate };
  }
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  if (lastPlayedDate === yesterday) {
    return { streak: streak + 1, lastPlayedDate: today };
  }
  return { streak: 1, lastPlayedDate: today };
};
