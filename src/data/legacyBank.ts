/**
 * Legacy 40-level curriculum + 200 in-file questions.
 * Preserved as exercise bank — no longer the primary Learn path.
 */
export {
  COURSE_SECTIONS as LEGACY_COURSE_SECTIONS,
  LEVELS as LEGACY_LEVELS,
  getLevelMeta as getLegacyLevelMeta,
  getSectionForLevel as getLegacySectionForLevel,
} from '@/data/course';

/** Re-export accessors; the 200-question array lives in questions.ts */
export {
  getQuestionByLevelAndType as getLegacyQuestionByLevelAndType,
  getPracticeQuestion as getLegacyPracticeQuestion,
  getRevisionQuestion as getLegacyRevisionQuestion,
} from '@/data/questions';

export const LEGACY_EXERCISE_BANK = {
  id: 'legacy-40-levels',
  title: 'Legacy Exercise Bank',
  levelCount: 40,
  questionCount: 200,
  status: 'legacy' as const,
  note: 'Former primary curriculum. Retained for review, placement, and inventory. Primary assessments now come from GujGyaniOffline.sqlite (250 QST items).',
};
