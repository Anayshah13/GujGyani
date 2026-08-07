import type { ContentStatus, CoreCourse, CourseLesson, CourseStage, CourseUnit } from './types';
import {
  LESSON_CONVERSATIONS,
  LESSON_DESCRIBE,
  LESSON_DIRECTIONS,
  LESSON_FAMILY,
  LESSON_FOOD,
  LESSON_FUTURE,
  LESSON_INTRODUCE,
  LESSON_NEGATION,
  LESSON_NUMBERS,
  LESSON_OBJECTS,
  LESSON_PAST,
  LESSON_PLACES,
  LESSON_POSSESSION,
  LESSON_PRESENT,
  LESSON_QUESTION_WORDS,
  LESSON_REQUESTS,
  LESSON_TIME,
  LESSON_VERBS,
  LESSON_WANTS,
  LESSON_WORD_ORDER,
  LESSON_YES_NO,
} from './lessons/expanded';
import { LESSON_GENDER } from './lessons/gender';
import { LESSON_GREETINGS } from './lessons/greetings';
import { LESSON_PRONOUNS } from './lessons/pronouns';

function plannedLesson(
  id: string,
  title: string,
  gujarati: string,
  objective: string,
  prerequisites: string[] = []
): CourseLesson {
  return {
    id,
    title,
    gujarati,
    objective,
    teaches: [],
    concepts: [],
    activities: [],
    contentStatus: 'planned',
    prerequisites,
  };
}

function unit(
  id: string,
  title: string,
  lessons: CourseLesson[],
  contentStatus: ContentStatus,
  subtitle?: string
): CourseUnit {
  return { id, title, subtitle, lessons, contentStatus };
}

const STAGE_1: CourseStage = {
  id: 'stage-survival',
  title: 'Survival Gujarati',
  subtitle: 'Speak from day one',
  sequence: 1,
  contentStatus: 'source-backed',
  units: [
    unit(
      'unit-1',
      'Meet Someone',
      [LESSON_GREETINGS, LESSON_PRONOUNS, LESSON_GENDER],
      'source-backed',
      'Greetings, pronouns & gender'
    ),
    unit(
      'unit-2',
      'Me & My World',
      [LESSON_INTRODUCE, LESSON_FAMILY, LESSON_POSSESSION],
      'source-backed',
      'Identity, family & belonging'
    ),
    unit(
      'unit-3',
      'Everyday Essentials',
      [LESSON_NUMBERS, LESSON_TIME, LESSON_PLACES, LESSON_OBJECTS, LESSON_REQUESTS],
      'source-backed',
      'Count, time, places & requests'
    ),
  ],
};

const STAGE_2: CourseStage = {
  id: 'stage-building',
  title: 'Building Gujarati',
  subtitle: 'Form real sentences',
  sequence: 2,
  contentStatus: 'source-backed',
  units: [
    unit(
      'unit-4',
      'Build Sentences',
      [LESSON_WORD_ORDER, LESSON_VERBS, LESSON_PRESENT],
      'source-backed',
      'SOV, verbs & present tense'
    ),
    unit(
      'unit-5',
      'Ask & Answer',
      [LESSON_QUESTION_WORDS, LESSON_YES_NO, LESSON_NEGATION],
      'source-backed',
      'Questions and negation'
    ),
    unit(
      'unit-6',
      'Everyday Interaction',
      [LESSON_FOOD, LESSON_WANTS, LESSON_DIRECTIONS, LESSON_CONVERSATIONS],
      'source-backed',
      'Food, needs & conversation'
    ),
  ],
};

const STAGE_3: CourseStage = {
  id: 'stage-functional',
  title: 'Functional Gujarati',
  subtitle: 'Past, future, description',
  sequence: 3,
  contentStatus: 'source-backed',
  units: [
    unit('unit-7', 'Talk About the Past', [LESSON_PAST], 'source-backed'),
    unit('unit-8', 'Talk About the Future', [LESSON_FUTURE], 'source-backed'),
    unit('unit-9', 'Describe People, Places & Things', [LESSON_DESCRIBE], 'source-backed'),
  ],
};

const STAGE_4: CourseStage = {
  id: 'stage-independent',
  title: 'Independent Gujarati',
  subtitle: 'Read and converse with support',
  sequence: 4,
  contentStatus: 'planned',
  units: [
    unit(
      'unit-10',
      'Reading Gujarati',
      [plannedLesson('core-10-1', 'Reading Gujarati', 'વાંચન', 'Read short texts.', ['core-9-1'])],
      'planned'
    ),
    unit(
      'unit-11',
      'Gujarati in Context',
      [
        plannedLesson('core-11-1', 'Gujarati in Context', 'સંદર્ભ', 'Use language in real settings.', [
          'core-10-1',
        ]),
      ],
      'planned'
    ),
    unit(
      'unit-12',
      'Conversation & Comprehension',
      [
        plannedLesson(
          'core-12-1',
          'Conversation & Comprehension',
          'સમજૂતી',
          'Sustain conversation and comprehension.',
          ['core-11-1']
        ),
      ],
      'planned'
    ),
  ],
};

export const CORE_COURSE: CoreCourse = {
  id: 'core-gujarati',
  title: 'Core Gujarati',
  stages: [STAGE_1, STAGE_2, STAGE_3, STAGE_4],
};

export function getAllCoreLessons(): CourseLesson[] {
  return CORE_COURSE.stages.flatMap((s) => s.units.flatMap((u) => u.lessons));
}

export function getImplementedLessons(): CourseLesson[] {
  return getAllCoreLessons().filter(
    (l) => l.contentStatus !== 'planned' && l.activities.length > 0
  );
}

export function getCoreLessonById(id: string): CourseLesson | undefined {
  return getAllCoreLessons().find((l) => l.id === id);
}

export function getNextPlayableLesson(completedIds: Set<string>): CourseLesson | undefined {
  for (const lesson of getAllCoreLessons()) {
    if (lesson.contentStatus === 'planned' || lesson.activities.length === 0) continue;
    if (completedIds.has(lesson.id)) continue;
    return lesson;
  }
  return getImplementedLessons()[0];
}

export function isLessonUnlocked(lesson: CourseLesson, _completedIds?: Set<string>): boolean {
  // All implemented lessons are open — no prerequisite gating.
  return lesson.contentStatus !== 'planned' && lesson.activities.length > 0;
}

export type CompletionStats = {
  done: number;
  total: number;
  /** Rounded 0–100. */
  percent: number;
};

function isPlayable(lesson: CourseLesson): boolean {
  return lesson.contentStatus !== 'planned' && lesson.activities.length > 0;
}

function completionOf(lessons: CourseLesson[], completedIds: Set<string>): CompletionStats {
  const playable = lessons.filter(isPlayable);
  const total = playable.length;
  const done = playable.filter((l) => completedIds.has(l.id)).length;
  return {
    done,
    total,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
  };
}

/** e.g. Greetings unit: 3/7 → 43%. */
export function getUnitCompletion(unit: CourseUnit, completedIds: Set<string>): CompletionStats {
  return completionOf(unit.lessons, completedIds);
}

export function getStageCompletion(stage: CourseStage, completedIds: Set<string>): CompletionStats {
  return completionOf(
    stage.units.flatMap((u) => u.lessons),
    completedIds
  );
}

export function getCourseCompletion(completedIds: Set<string>): CompletionStats {
  return completionOf(getAllCoreLessons(), completedIds);
}
