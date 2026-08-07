import type { CourseLesson } from '../types';

/**
 * LESSON 1 — Greetings
 * Primary sources: VOC-0001, PHR-0001/0002/0004, GRM-0003
 * Exercises from question_bank (QST-*) with traceability.
 */
export const LESSON_GREETINGS: CourseLesson = {
  id: 'core-1-1',
  title: 'Greetings',
  gujarati: 'નમસ્તે',
  objective: 'Greet someone and respond appropriately.',
  datasetLessonId: 'LSN-001',
  contentStatus: 'source-backed',
  prerequisites: [],
  teaches: [
    'VOC-0001',
    'PHR-0001',
    'PHR-0002',
    'PHR-0003',
    'PHR-0004',
    'GRM-0003',
    'SKL-CONVERSATION',
    'SKL-SPEAKING',
    'SKL-VOCABULARY',
  ],
  concepts: ['vocabulary.greetings', 'conversation.greetings'],
  activities: [
    {
      id: 'core-1-1-intro-namaste',
      pedagogy: 'introduce',
      activityType: 'teach_card',
      concepts: ['vocabulary.greetings'],
      teachCard: {
        gujarati: 'નમસ્તે!',
        english: 'hello! (formal use among Hindus)',
        transliteration: 'namaste!',
        note: 'A common formal greeting.',
        entityIds: ['VOC-0001'],
        provenanceKind: 'source-attested',
      },
    },
    {
      id: 'core-1-1-intro-kemcho',
      pedagogy: 'introduce',
      activityType: 'teach_card',
      concepts: ['conversation.greetings'],
      teachCard: {
        gujarati: 'તમે કેમ છો?',
        english: 'how are you? (also hello informally)',
        transliteration: 'tame kem cho?',
        note: 'Everyday way to ask how someone is — also used as a casual hello.',
        entityIds: ['PHR-0001', 'GRM-0003'],
        provenanceKind: 'source-attested',
      },
    },
    {
      id: 'core-1-1-intro-fine',
      pedagogy: 'introduce',
      activityType: 'teach_card',
      concepts: ['conversation.greetings'],
      teachCard: {
        gujarati: 'સારું છે',
        english: "(I'm) fine (lit. it is good)",
        transliteration: 'sāruṁ che',
        note: 'A natural reply when someone asks કેમ છો?',
        entityIds: ['PHR-0004'],
        provenanceKind: 'source-attested',
      },
    },
    {
      id: 'core-1-1-recognize-meaning',
      pedagogy: 'recognize',
      activityType: 'bank_question',
      concepts: ['vocabulary.greetings'],
      bankQuestionId: 'QST-0015',
      label: 'Recognize the meaning',
    },
    {
      id: 'core-1-1-recognize-manners',
      pedagogy: 'recognize',
      activityType: 'bank_question',
      concepts: ['conversation.greetings'],
      bankQuestionId: 'QST-0003',
      label: 'Greeting manners',
    },
    {
      id: 'core-1-1-produce-speak',
      pedagogy: 'produce',
      activityType: 'bank_question',
      concepts: ['vocabulary.greetings', 'conversation.greetings'],
      bankQuestionId: 'QST-0016',
      label: 'Say નમસ્તે',
    },
    {
      id: 'core-1-1-recall-mistake',
      pedagogy: 'recall',
      activityType: 'bank_question',
      concepts: ['conversation.greetings'],
      bankQuestionId: 'QST-0010',
      label: 'Avoid a common greeting mistake',
    },
    {
      id: 'core-1-1-context-match',
      pedagogy: 'use_in_context',
      activityType: 'bank_question',
      concepts: ['grammar.pronouns', 'conversation.greetings'],
      bankQuestionId: 'QST-0037',
      label: 'Match a polite exchange',
    },
  ],
};
