import type { CourseLesson } from '../types';

/**
 * LESSON 3 — Gujarati Gender
 *
 * મારો is NOT attested as a standalone textbook form in the canonical dataset.
 * We teach gender agreement with source-backed મોટો / મોટી / મોટું (EXS-0068/70/72)
 * and attested મારી / મારું (EXS-0078, VOC-0072).
 * Deliberate-mistake demo uses GRM-0005 correction: છોકરી મોટું છે → મોટી.
 */
export const LESSON_GENDER: CourseLesson = {
  id: 'core-2-2',
  title: 'Gujarati Gender',
  gujarati: 'મોટો / મોટી / મોટું',
  objective: 'Understand basic gender agreement on variable adjectives.',
  datasetLessonId: 'LSN-001',
  contentStatus: 'source-backed',
  prerequisites: ['core-1-1', 'core-1-2'],
  teaches: [
    'GRM-0004',
    'GRM-0005',
    'EXS-0068',
    'EXS-0070',
    'EXS-0072',
    'EXS-0078',
    'VOC-0072',
    'VOC-0009',
    'SKL-GRAMMAR-NOUN-GENDER',
    'SKL-GRAMMAR-ADJECTIVE-AGREEMENT',
  ],
  concepts: ['grammar.gender_nouns', 'grammar.gender_agreement'],
  activities: [
    {
      id: 'core-2-2-intro-nouns',
      pedagogy: 'introduce',
      activityType: 'teach_card',
      concepts: ['grammar.gender_nouns'],
      teachCard: {
        gujarati: '-ો / -ી / -ું',
        english: 'masculine / feminine / neuter noun endings (typical pattern)',
        note: 'Many nouns follow this pattern: છોકરો (boy), છોકરી (girl), છોકરું (child).',
        entityIds: ['GRM-0004', 'EXS-0061'],
        provenanceKind: 'derived-pedagogical',
      },
    },
    {
      id: 'core-2-2-intro-moto',
      pedagogy: 'introduce',
      activityType: 'teach_card',
      concepts: ['grammar.gender_agreement'],
      teachCard: {
        gujarati: 'છોકરો મોટો છે',
        english: 'the boy is big',
        note: 'Masculine noun → adjective ends in -ો.',
        entityIds: ['EXS-0068', 'GRM-0005'],
        provenanceKind: 'source-attested',
      },
    },
    {
      id: 'core-2-2-intro-moti',
      pedagogy: 'introduce',
      activityType: 'teach_card',
      concepts: ['grammar.gender_agreement'],
      teachCard: {
        gujarati: 'છોકરી મોટી છે',
        english: 'the girl is big',
        note: 'Feminine noun → adjective ends in -ી.',
        entityIds: ['EXS-0070', 'GRM-0005'],
        provenanceKind: 'source-attested',
      },
    },
    {
      id: 'core-2-2-intro-motu',
      pedagogy: 'introduce',
      activityType: 'teach_card',
      concepts: ['grammar.gender_agreement'],
      teachCard: {
        gujarati: 'છોકરું મોટું છે',
        english: 'the child is big',
        note: 'Neuter noun → adjective ends in -ું. Possessives like મારું follow the same pattern.',
        entityIds: ['EXS-0072', 'VOC-0072', 'GRM-0005'],
        provenanceKind: 'source-attested',
      },
    },
    {
      id: 'core-2-2-recognize-gender',
      pedagogy: 'recognize',
      activityType: 'bank_question',
      concepts: ['grammar.gender_nouns'],
      bankQuestionId: 'QST-0004',
      label: 'Recognize noun gender rules',
    },
    {
      id: 'core-2-2-recognize-agreement',
      pedagogy: 'recognize',
      activityType: 'bank_question',
      concepts: ['grammar.gender_agreement'],
      bankQuestionId: 'QST-0005',
      label: 'Recognize adjective agreement',
    },
    {
      id: 'core-2-2-deliberate-mistake',
      pedagogy: 'recall',
      activityType: 'bank_question',
      concepts: ['grammar.gender_agreement'],
      bankQuestionId: 'QST-0012',
      label: 'Common gender-agreement mistake',
    },
    {
      id: 'core-2-2-mari-example',
      pedagogy: 'use_in_context',
      activityType: 'teach_card',
      concepts: ['grammar.gender_agreement'],
      teachCard: {
        gujarati: 'મારી બહેનો માંદી છે',
        english: 'my sisters are ill',
        transliteration: 'mārī baheno māṁdī che',
        note: 'મારી and માંદી both take the feminine -ી ending — same idea as મોટી.',
        entityIds: ['EXS-0078', 'VOC-0072', 'GRM-0005'],
        provenanceKind: 'source-attested',
      },
    },
    {
      id: 'core-2-2-review-noun-mistake',
      pedagogy: 'review',
      activityType: 'bank_question',
      concepts: ['grammar.gender_nouns'],
      bankQuestionId: 'QST-0011',
      label: 'Review noun gender pitfalls',
    },
  ],
};
