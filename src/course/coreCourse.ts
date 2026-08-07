import type { ContentStatus, CoreCourse, CourseLesson, CourseStage, CourseUnit } from './types';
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
  contentStatus: 'partially-backed',
  units: [
    unit(
      'unit-1',
      'Meet Someone',
      [
        LESSON_GREETINGS,
        LESSON_PRONOUNS,
        plannedLesson(
          'core-1-3',
          'Introduce Yourself',
          'હું … છું',
          'Say who you are using Unit 1 frames.',
          ['core-1-1', 'core-1-2']
        ),
      ],
      'partially-backed',
      'Greetings & identity'
    ),
    unit(
      'unit-2',
      'Me & My World',
      [
        plannedLesson('core-2-1', 'People & Family', 'પરિવાર', 'Talk about people around you.', [
          'core-1-2',
        ]),
        LESSON_GENDER,
        plannedLesson(
          'core-2-3',
          'Possession',
          'મારું',
          'Express basic possession (requires more possessive coverage).',
          ['core-2-2']
        ),
      ],
      'partially-backed'
    ),
    unit(
      'unit-3',
      'Everyday Essentials',
      [
        plannedLesson('core-3-1', 'Numbers', 'એક', 'Count with basic numerals.'),
        plannedLesson('core-3-2', 'Time', 'સમય', 'Talk about basic time.'),
        plannedLesson('core-3-3', 'Places', 'જગ્યા', 'Name common places.'),
        plannedLesson('core-3-4', 'Common Objects', 'વસ્તુઓ', 'Name everyday objects.'),
        plannedLesson('core-3-5', 'Basic Requests', 'વિનંતી', 'Make simple requests.'),
      ],
      'planned'
    ),
  ],
};

const STAGE_2: CourseStage = {
  id: 'stage-building',
  title: 'Building Gujarati',
  subtitle: 'Form real sentences',
  sequence: 2,
  contentStatus: 'planned',
  units: [
    unit(
      'unit-4',
      'Build Sentences',
      [
        plannedLesson('core-4-1', 'Gujarati Word Order', 'વાક્ય', 'Use SOV patterns.'),
        plannedLesson('core-4-2', 'Common Verbs', 'ક્રિયા', 'Use high-frequency verbs.'),
        plannedLesson('core-4-3', 'Present Tense', 'વર્તમાન', 'Describe present actions.'),
      ],
      'planned'
    ),
    unit(
      'unit-5',
      'Ask & Answer',
      [
        plannedLesson('core-5-1', 'Question Words', 'પ્રશ્ન', 'Ask with કોણ/શું/ક્યાં…'),
        plannedLesson('core-5-2', 'Yes/No Questions', 'હા / ના', 'Form yes/no questions.'),
        plannedLesson('core-5-3', 'Negation', 'નથી', 'Negate simple statements.'),
      ],
      'planned'
    ),
    unit(
      'unit-6',
      'Everyday Interaction',
      [
        plannedLesson('core-6-1', 'Food & Drink', 'ભોજન', 'Order and talk about food.'),
        plannedLesson('core-6-2', 'Wants & Needs', 'જોઈએ', 'Express wants and needs.'),
        plannedLesson('core-6-3', 'Directions', 'દિશા', 'Ask for and give directions.'),
        plannedLesson('core-6-4', 'Common Conversations', 'વાતચીત', 'Hold short exchanges.'),
      ],
      'planned'
    ),
  ],
};

const STAGE_3: CourseStage = {
  id: 'stage-functional',
  title: 'Functional Gujarati',
  subtitle: 'Past, future, description',
  sequence: 3,
  contentStatus: 'planned',
  units: [
    unit(
      'unit-7',
      'Talk About the Past',
      [plannedLesson('core-7-1', 'Talk About the Past', 'ભૂતકાળ', 'Describe past events.')],
      'planned'
    ),
    unit(
      'unit-8',
      'Talk About the Future',
      [plannedLesson('core-8-1', 'Talk About the Future', 'ભવિષ્ય', 'Talk about plans.')],
      'planned'
    ),
    unit(
      'unit-9',
      'Describe People, Places & Things',
      [
        plannedLesson(
          'core-9-1',
          'Describe People, Places & Things',
          'વર્ણન',
          'Use descriptive language.'
        ),
      ],
      'planned'
    ),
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
      [plannedLesson('core-10-1', 'Reading Gujarati', 'વાંચન', 'Read short texts.')],
      'planned'
    ),
    unit(
      'unit-11',
      'Gujarati in Context',
      [plannedLesson('core-11-1', 'Gujarati in Context', 'સંદર્ભ', 'Use language in real settings.')],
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
          'Sustain conversation and comprehension.'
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
  return getAllCoreLessons().filter((l) => l.contentStatus === 'source-backed' && l.activities.length > 0);
}

export function getCoreLessonById(id: string): CourseLesson | undefined {
  return getAllCoreLessons().find((l) => l.id === id);
}

export function getNextPlayableLesson(completedIds: Set<string>): CourseLesson | undefined {
  for (const lesson of getAllCoreLessons()) {
    if (lesson.contentStatus === 'planned' || lesson.activities.length === 0) continue;
    if (completedIds.has(lesson.id)) continue;
    const prereqsMet = lesson.prerequisites.every((p) => completedIds.has(p));
    if (prereqsMet) return lesson;
  }
  return getImplementedLessons()[0];
}

export function isLessonUnlocked(lesson: CourseLesson, completedIds: Set<string>): boolean {
  if (lesson.contentStatus === 'planned' && lesson.activities.length === 0) return false;
  return lesson.prerequisites.every((p) => completedIds.has(p));
}
