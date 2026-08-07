/**
 * Course architecture types.
 * Lessons REFERENCE knowledge + question_bank entities — they do not duplicate Gujarati content.
 */

import type { ConceptId } from '@/knowledge/types';
import type { Question, QuestionType } from '@/data/types';

export type ContentStatus = 'source-backed' | 'partially-backed' | 'planned';

export type PedagogyPhase =
  | 'introduce'
  | 'recognize'
  | 'recall'
  | 'construct'
  | 'produce'
  | 'use_in_context'
  | 'review'
  | 'adaptive_extra';

export type ActivityType =
  | 'teach_card'
  | 'multiple_choice'
  | 'match_pairs'
  | 'fill_blank'
  | 'sentence_order'
  | 'translation'
  | 'listen_select'
  | 'speak'
  | 'short_answer'
  | 'dialogue'
  | 'reading'
  | 'review'
  | 'bank_question';

export type LearnerGoal = 'general' | 'student' | 'public_service';

export type LearnerRole =
  | 'police'
  | 'government_officer'
  | 'healthcare'
  | 'other';

export type LearnerProfile = {
  goal: LearnerGoal;
  role?: LearnerRole;
  proficiencyLevel: number;
  preferredScriptSupport: 'full' | 'fade' | 'minimal';
  onboardingComplete: boolean;
};

export type TeachCardContent = {
  gujarati: string;
  english: string;
  transliteration?: string;
  note?: string;
  /** Knowledge entity IDs this card teaches. */
  entityIds: string[];
  provenanceKind: 'source-attested' | 'derived-pedagogical' | 'llm-generated';
};

export type LessonActivity = {
  id: string;
  pedagogy: PedagogyPhase;
  activityType: ActivityType;
  /** Concepts this activity trains. */
  concepts: ConceptId[];
  /** Prefer a QST-* from question_bank when set. */
  bankQuestionId?: string;
  /** Inline teach card when not using bank question. */
  teachCard?: TeachCardContent;
  /** Inline quiz item (match, blanks, listen_choice, etc.) when not using bank. */
  inlineQuestion?: Question;
  /** Extra practice banner when injected adaptively. */
  isExtraPractice?: boolean;
  label?: string;
};

export type CourseLesson = {
  id: string;
  title: string;
  gujarati: string;
  objective: string;
  /** Canonical knowledge entity IDs (VOC/PHR/GRM/EXS/SKL…). */
  teaches: string[];
  concepts: ConceptId[];
  activities: LessonActivity[];
  contentStatus: ContentStatus;
  /** Textbook dataset lesson this maps to, if any. */
  datasetLessonId?: string;
  prerequisites: string[];
};

export type CourseUnit = {
  id: string;
  title: string;
  subtitle?: string;
  lessons: CourseLesson[];
  contentStatus: ContentStatus;
};

export type CourseStage = {
  id: string;
  title: string;
  subtitle: string;
  sequence: number;
  units: CourseUnit[];
  contentStatus: ContentStatus;
};

export type CoreCourse = {
  id: 'core-gujarati';
  title: string;
  stages: CourseStage[];
};

export type ContextModule = {
  id: string;
  audience: LearnerGoal;
  role?: LearnerRole;
  title: string;
  objective: string;
  prerequisites: string[];
  teaches: string[];
  dialogues: string[];
  activities: LessonActivity[];
  contentStatus: ContentStatus;
};

export type ContextPath = {
  id: string;
  title: string;
  goal: LearnerGoal;
  modules: ContextModule[];
};

/** Map activity type → existing quiz renderer type when resolving bank questions. */
export const ACTIVITY_TO_QUESTION_TYPE: Partial<Record<ActivityType, QuestionType>> = {
  multiple_choice: 'theory',
  fill_blank: 'blanks',
  sentence_order: 'sentence',
  translation: 'translation',
  match_pairs: 'translation',
  speak: 'pronunciation',
  listen_select: 'listen_choice',
  bank_question: 'theory',
  review: 'theory',
};
