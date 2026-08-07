import type { CourseLesson, LessonActivity } from '../types';
import type { Question } from '@/data/types';

function inline(
  partial: Omit<LessonActivity, 'inlineQuestion' | 'activityType'> & {
    activityType: LessonActivity['activityType'];
    question: Question;
  }
): LessonActivity {
  const { question, ...rest } = partial;
  return {
    ...rest,
    inlineQuestion: question,
  };
}

/**
 * LESSON 1 — Greetings
 * Mix of teach cards + bank items + inline variety (match, blanks, listen, odd-one-out, spot-error).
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
    inline({
      id: 'core-1-1-listen-namaste',
      pedagogy: 'recognize',
      activityType: 'listen_select',
      concepts: ['vocabulary.greetings'],
      label: 'Listen: what did you hear?',
      question: {
        id: 'core-1-1-q-listen',
        level: 1,
        type: 'listen_choice',
        question: 'Listen carefully. What does this greeting mean?',
        audioText: 'નમસ્તે',
        options: ['Hello', 'Goodbye', 'Thank you', 'Sorry', 'Please'],
        answer: 'Hello',
        explanation: 'નમસ્તે is a formal hello.',
      },
    }),
    inline({
      id: 'core-1-1-match-greetings',
      pedagogy: 'recognize',
      activityType: 'match_pairs',
      concepts: ['vocabulary.greetings', 'conversation.greetings'],
      label: 'Match the columns',
      question: {
        id: 'core-1-1-q-match',
        level: 1,
        type: 'translation',
        question: 'Match each English phrase with the Gujarati greeting.',
        pairs: [
          { english: 'Hello', gujarati: 'નમસ્તે' },
          { english: 'How are you?', gujarati: 'કેમ છો?' },
          { english: "I'm fine", gujarati: 'સારું છે' },
          { english: 'Come again / goodbye', gujarati: 'આવજો' },
        ],
        explanation: 'These are the core greeting & leave-taking phrases.',
      },
    }),
    inline({
      id: 'core-1-1-blank-kem',
      pedagogy: 'recall',
      activityType: 'fill_blank',
      concepts: ['conversation.greetings'],
      label: 'Fill in the blank',
      question: {
        id: 'core-1-1-q-blank',
        level: 1,
        type: 'blanks',
        question: 'Complete the everyday greeting.',
        sentenceWithBlank: 'તમે ___ છો?',
        gujaratiText: 'તમે કેમ છો?',
        answer: 'કેમ',
        hints: ['કેમ', 'ક્યાં', 'કોણ', 'ક્યારે'],
        options: ['કેમ', 'ક્યાં', 'કોણ', 'ક્યારે', 'કેટલા'],
        explanation: 'કેમ છો? means “how are you?”',
      },
    }),
    inline({
      id: 'core-1-1-odd-out',
      pedagogy: 'recognize',
      activityType: 'multiple_choice',
      concepts: ['vocabulary.greetings'],
      label: 'Odd one out',
      question: {
        id: 'core-1-1-q-odd',
        level: 1,
        type: 'odd_one_out',
        question: 'Which word is NOT a greeting or farewell?',
        options: ['નમસ્તે', 'કેમ છો?', 'આવજો', 'આભાર', 'સારું છે'],
        answer: 'આભાર',
        explanation: 'આભાર means “thank you” — polite, but not a greeting or goodbye.',
      },
    }),
    inline({
      id: 'core-1-1-spot-error',
      pedagogy: 'use_in_context',
      activityType: 'multiple_choice',
      concepts: ['conversation.greetings'],
      label: 'Spot the mistake',
      question: {
        id: 'core-1-1-q-spot',
        level: 1,
        type: 'spot_error',
        question: 'Someone asks how you are. Find the wrong word in this reply.',
        words: ['હું', 'સારું', 'છો'],
        errorIndex: 2,
        correctWord: 'છું',
        explanation: 'With હું you need છું, not છો (which goes with તમે).',
      },
    }),
    {
      id: 'core-1-1-recognize-meaning',
      pedagogy: 'recognize',
      activityType: 'bank_question',
      concepts: ['vocabulary.greetings'],
      bankQuestionId: 'QST-0015',
      label: 'Recognize the meaning',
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
      id: 'core-1-1-context-match',
      pedagogy: 'use_in_context',
      activityType: 'bank_question',
      concepts: ['grammar.pronouns', 'conversation.greetings'],
      bankQuestionId: 'QST-0037',
      label: 'Match a polite exchange',
    },
  ],
};
