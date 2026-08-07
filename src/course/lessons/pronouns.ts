import type { CourseLesson } from '../types';

/**
 * LESSON 2 — I, You & We
 * Primary sources: GRM-0001 + textbook examples EXS-0048…
 * Exercises primarily from question_bank blanks/sentence items.
 */
export const LESSON_PRONOUNS: CourseLesson = {
  id: 'core-1-2',
  title: 'I, You & We',
  gujarati: 'હું / તમે',
  objective: 'Use basic pronouns and simple Gujarati sentence patterns with હોવું.',
  datasetLessonId: 'LSN-001',
  contentStatus: 'source-backed',
  prerequisites: ['core-1-1'],
  teaches: [
    'GRM-0001',
    'EXS-0048',
    'EXS-0049',
    'EXS-0051',
    'EXS-0006',
    'EXS-0052',
    'SKL-GRAMMAR-PRONOUN-USAGE',
    'SKL-GRAMMAR-VERB-CONJUGATION',
    'SKL-GRAMMAR-SENTENCE-FORMATION',
  ],
  concepts: ['grammar.pronouns', 'grammar.copula_present'],
  activities: [
    {
      id: 'core-1-2-intro-rule',
      pedagogy: 'introduce',
      activityType: 'teach_card',
      concepts: ['grammar.pronouns', 'grammar.copula_present'],
      teachCard: {
        gujarati: 'હું … છું',
        english: 'I am … (હું takes છું)',
        note: 'હું takes છું, તું/તે take છે, તમે takes છો, અમે/આપણે take છીએ. The verb follows the person — not gender.',
        entityIds: ['GRM-0001'],
        provenanceKind: 'derived-pedagogical',
      },
    },
    {
      id: 'core-1-2-intro-example',
      pedagogy: 'introduce',
      activityType: 'teach_card',
      concepts: ['grammar.copula_present'],
      teachCard: {
        gujarati: 'હું ગુજરાતી છું',
        english: 'I am Gujarati',
        transliteration: 'huṁ gujarātī chuṁ',
        note: 'Same pattern: હું … છું.',
        entityIds: ['EXS-0048', 'GRM-0001'],
        provenanceKind: 'source-attested',
      },
    },
    {
      id: 'core-1-2-recognize-rule',
      pedagogy: 'recognize',
      activityType: 'bank_question',
      concepts: ['grammar.pronouns', 'grammar.copula_present'],
      bankQuestionId: 'QST-0001',
      label: 'Recognize the pronoun + હોવું rule',
    },
    {
      id: 'core-1-2-construct-sentence',
      pedagogy: 'construct',
      activityType: 'bank_question',
      concepts: ['grammar.pronouns', 'grammar.copula_present'],
      bankQuestionId: 'QST-0026',
      label: 'Build: I am fine',
    },
    {
      id: 'core-1-2-construct-tame',
      pedagogy: 'construct',
      activityType: 'bank_question',
      concepts: ['grammar.pronouns'],
      bankQuestionId: 'QST-0028',
      label: 'Build a polite question',
    },
    {
      id: 'core-1-2-recall-blank',
      pedagogy: 'recall',
      activityType: 'bank_question',
      concepts: ['grammar.copula_present'],
      bankQuestionId: 'QST-0051',
      label: 'Fill: હું ગુજરાતી ___',
    },
    {
      id: 'core-1-2-recall-tame-blank',
      pedagogy: 'recall',
      activityType: 'bank_question',
      concepts: ['grammar.copula_present'],
      bankQuestionId: 'QST-0053',
      label: 'Fill: તમે ગુજરાતી ___',
    },
    {
      id: 'core-1-2-mistake',
      pedagogy: 'review',
      activityType: 'bank_question',
      concepts: ['grammar.pronouns', 'grammar.copula_present'],
      bankQuestionId: 'QST-0008',
      label: 'Spot the common pronoun mistake',
    },
    {
      id: 'core-1-2-context-match',
      pedagogy: 'use_in_context',
      activityType: 'bank_question',
      concepts: ['grammar.pronouns'],
      bankQuestionId: 'QST-0038',
      label: 'Match pronoun sentences',
    },
  ],
};
