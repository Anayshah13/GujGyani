import type { ConceptId } from '@/knowledge/types';
import type { CourseLesson, LessonActivity, PedagogyPhase, TeachCardContent } from '../types';

type TeachSpec = {
  id: string;
  pedagogy?: PedagogyPhase;
  concepts: ConceptId[];
  card: TeachCardContent;
};

type BankSpec = {
  id: string;
  pedagogy: PedagogyPhase;
  concepts: ConceptId[];
  bankQuestionId: string;
  label: string;
};

function teach(spec: TeachSpec): LessonActivity {
  return {
    id: spec.id,
    pedagogy: spec.pedagogy ?? 'introduce',
    activityType: 'teach_card',
    concepts: spec.concepts,
    teachCard: spec.card,
  };
}

function bank(spec: BankSpec): LessonActivity {
  return {
    id: spec.id,
    pedagogy: spec.pedagogy,
    activityType: 'bank_question',
    concepts: spec.concepts,
    bankQuestionId: spec.bankQuestionId,
    label: spec.label,
  };
}

function lesson(
  partial: Omit<CourseLesson, 'activities' | 'contentStatus'> & {
    activities: LessonActivity[];
    contentStatus?: CourseLesson['contentStatus'];
  }
): CourseLesson {
  return {
    ...partial,
    contentStatus: partial.contentStatus ?? 'source-backed',
  };
}

/** Introduce Yourself — LSN-001 identity frames. */
export const LESSON_INTRODUCE: CourseLesson = lesson({
  id: 'core-1-3',
  title: 'Introduce Yourself',
  gujarati: 'હું … છું',
  objective: 'Say who you are using હું … છું.',
  datasetLessonId: 'LSN-001',
  prerequisites: ['core-2-2'],
  teaches: ['GRM-0001', 'EXS-0048', 'VOC-0006', 'SKL-SPEAKING'],
  concepts: ['grammar.pronouns', 'grammar.copula_present'],
  activities: [
    teach({
      id: 'core-1-3-intro-frame',
      concepts: ['grammar.copula_present'],
      card: {
        gujarati: 'હું દીપક છું',
        english: 'I am Deepak',
        transliteration: 'huṁ dīpak chuṁ',
        note: 'Name introductions use the same હું … છું frame.',
        entityIds: ['GRM-0001', 'EXS-0048'],
        provenanceKind: 'derived-pedagogical',
      },
    }),
    teach({
      id: 'core-1-3-intro-nationality',
      concepts: ['grammar.copula_present'],
      card: {
        gujarati: 'હું અમેરિકન છું',
        english: 'I am American',
        transliteration: 'huṁ amerikān chuṁ',
        note: 'Nationality and identity adjectives sit before છું.',
        entityIds: ['VOC-0006', 'GRM-0001'],
        provenanceKind: 'source-attested',
      },
    }),
    {
      id: 'core-1-3-match-identity',
      pedagogy: 'recognize',
      activityType: 'match_pairs',
      concepts: ['grammar.pronouns', 'grammar.copula_present'],
      label: 'Match the columns',
      inlineQuestion: {
        id: 'core-1-3-q-match',
        level: 1,
        type: 'translation',
        question: 'Match each English line with the Gujarati introduction.',
        pairs: [
          { english: 'I am Deepak', gujarati: 'હું દીપક છું' },
          { english: 'I am American', gujarati: 'હું અમેરિકન છું' },
          { english: 'I am Gujarati', gujarati: 'હું ગુજરાતી છું' },
          { english: 'This is Neela', gujarati: 'આ નીલા છે' },
        ],
        explanation: 'Introductions use હું … છું or આ … છે.',
      },
    },
    {
      id: 'core-1-3-blank-chu',
      pedagogy: 'recall',
      activityType: 'fill_blank',
      concepts: ['grammar.copula_present'],
      label: 'Fill in the blank',
      inlineQuestion: {
        id: 'core-1-3-q-blank',
        level: 1,
        type: 'blanks',
        question: 'Complete the introduction.',
        sentenceWithBlank: 'હું દીપક ___',
        gujaratiText: 'હું દીપક છું',
        answer: 'છું',
        hints: ['છે', 'છો', 'છીએ'],
        options: ['છું', 'છે', 'છો', 'છીએ', 'નથી'],
        explanation: 'હું takes છું.',
      },
    },
    bank({
      id: 'core-1-3-build-name',
      pedagogy: 'construct',
      concepts: ['grammar.pronouns', 'grammar.copula_present'],
      bankQuestionId: 'QST-0027',
      label: 'Build: I am Deepak',
    }),
    bank({
      id: 'core-1-3-build-neela',
      pedagogy: 'construct',
      concepts: ['grammar.copula_present'],
      bankQuestionId: 'QST-0029',
      label: 'Build: this is Neela',
    }),
    bank({
      id: 'core-1-3-blank-gujarati',
      pedagogy: 'recall',
      concepts: ['grammar.copula_present'],
      bankQuestionId: 'QST-0055',
      label: 'Fill: I am Gujarati',
    }),
    bank({
      id: 'core-1-3-blank-indian',
      pedagogy: 'recall',
      concepts: ['grammar.copula_present'],
      bankQuestionId: 'QST-0056',
      label: 'Fill: you are Indian',
    }),
    bank({
      id: 'core-1-3-match',
      pedagogy: 'use_in_context',
      concepts: ['grammar.pronouns'],
      bankQuestionId: 'QST-0040',
      label: 'Match identity sentences',
    }),
  ],
});

/** People & Family. */
export const LESSON_FAMILY: CourseLesson = lesson({
  id: 'core-2-1',
  title: 'People & Family',
  gujarati: 'પરિવાર',
  objective: 'Name close family and use polite kinship terms.',
  datasetLessonId: 'LSN-005',
  prerequisites: ['core-1-3'],
  teaches: ['PHR-0005', 'PHR-0006', 'PHR-0007', 'VOC-0091', 'VOC-0120', 'VOC-0081', 'GRM-0040'],
  concepts: ['vocabulary.family'],
  activities: [
    teach({
      id: 'core-2-1-intro-siblings',
      concepts: ['vocabulary.family'],
      card: {
        gujarati: 'મોટા ભાઈ / નાનો ભાઈ',
        english: 'older brother / younger brother',
        note: 'મોટા and નાનો mark relative age.',
        entityIds: ['PHR-0005', 'PHR-0006'],
        provenanceKind: 'source-attested',
      },
    }),
    teach({
      id: 'core-2-1-intro-sister',
      concepts: ['vocabulary.family'],
      card: {
        gujarati: 'મોટી બહેન',
        english: 'older sister',
        transliteration: 'moṭī bahen',
        entityIds: ['PHR-0007'],
        provenanceKind: 'source-attested',
      },
    }),
    teach({
      id: 'core-2-1-intro-parents',
      concepts: ['vocabulary.family'],
      card: {
        gujarati: 'મા / પત્ની',
        english: 'Mum / wife',
        transliteration: 'mā / patnī',
        note: 'Kinship terms often carry politeness expectations.',
        entityIds: ['VOC-0120', 'VOC-0081', 'GRM-0040'],
        provenanceKind: 'source-attested',
      },
    }),
    bank({
      id: 'core-2-1-kinship-rule',
      pedagogy: 'recognize',
      concepts: ['vocabulary.family'],
      bankQuestionId: 'QST-0248',
      label: 'Kinship & politeness',
    }),
    bank({
      id: 'core-2-1-say-masi',
      pedagogy: 'produce',
      concepts: ['vocabulary.family'],
      bankQuestionId: 'QST-0200',
      label: 'Say માસી',
    }),
    bank({
      id: 'core-2-1-say-mama',
      pedagogy: 'produce',
      concepts: ['vocabulary.family'],
      bankQuestionId: 'QST-0201',
      label: 'Say મામા',
    }),
    bank({
      id: 'core-2-1-say-parents',
      pedagogy: 'produce',
      concepts: ['vocabulary.family'],
      bankQuestionId: 'QST-0261',
      label: 'Say માબાપ',
    }),
    bank({
      id: 'core-2-1-context',
      pedagogy: 'use_in_context',
      concepts: ['vocabulary.family'],
      bankQuestionId: 'QST-0146',
      label: 'Build: we meet our friends',
    }),
  ],
});

/** Possession. */
export const LESSON_POSSESSION: CourseLesson = lesson({
  id: 'core-2-3',
  title: 'Possession',
  gujarati: 'મારું',
  objective: 'Express basic possession with મારું / તમારું and “to have”.',
  datasetLessonId: 'LSN-003',
  prerequisites: ['core-2-1'],
  teaches: ['VOC-0072', 'GRM-0024', 'GRM-0018'],
  concepts: ['grammar.possession', 'grammar.gender_agreement'],
  activities: [
    teach({
      id: 'core-2-3-intro-maru',
      concepts: ['grammar.possession'],
      card: {
        gujarati: 'મારું',
        english: 'my / mine (neuter / default citation form)',
        transliteration: 'māruṁ',
        note: 'Possessives agree in gender like variable adjectives.',
        entityIds: ['VOC-0072', 'GRM-0024'],
        provenanceKind: 'source-attested',
      },
    }),
    teach({
      id: 'core-2-3-intro-tamaru',
      concepts: ['grammar.possession'],
      card: {
        gujarati: 'તમારું',
        english: 'your (polite)',
        transliteration: 'tamāruṁ',
        entityIds: ['GRM-0024'],
        provenanceKind: 'source-attested',
      },
    }),
    teach({
      id: 'core-2-3-intro-have',
      concepts: ['grammar.possession'],
      card: {
        gujarati: 'મારે … છે',
        english: 'I have … (lit. to-me … is)',
        note: 'Gujarati often expresses “have” with a dative experiencer + છે.',
        entityIds: ['GRM-0024'],
        provenanceKind: 'derived-pedagogical',
      },
    }),
    bank({
      id: 'core-2-3-have-rule',
      pedagogy: 'recognize',
      concepts: ['grammar.possession'],
      bankQuestionId: 'QST-0127',
      label: 'Recognize “to have”',
    }),
    bank({
      id: 'core-2-3-say-tamaru',
      pedagogy: 'produce',
      concepts: ['grammar.possession'],
      bankQuestionId: 'QST-0136',
      label: 'Say તમારું',
    }),
    bank({
      id: 'core-2-3-say-maru',
      pedagogy: 'produce',
      concepts: ['grammar.possession'],
      bankQuestionId: 'QST-0137',
      label: 'Say મારું',
    }),
    bank({
      id: 'core-2-3-mistake',
      pedagogy: 'review',
      concepts: ['grammar.possession'],
      bankQuestionId: 'QST-0135',
      label: 'Avoid a possession mistake',
    }),
    bank({
      id: 'core-2-3-nun',
      pedagogy: 'use_in_context',
      concepts: ['grammar.possession'],
      bankQuestionId: 'QST-0252',
      label: 'Further uses of નું',
    }),
  ],
});

/** Numbers. */
export const LESSON_NUMBERS: CourseLesson = lesson({
  id: 'core-3-1',
  title: 'Numbers',
  gujarati: 'એક બે ત્રણ',
  objective: 'Recognize and use basic numerals.',
  datasetLessonId: 'LSN-003',
  prerequisites: ['core-2-3'],
  teaches: ['VOC-0029', 'VOC-0034', 'VOC-0080'],
  concepts: ['vocabulary.numbers'],
  activities: [
    teach({
      id: 'core-3-1-intro-3',
      concepts: ['vocabulary.numbers'],
      card: {
        gujarati: 'ત્રણ',
        english: 'three',
        transliteration: 'traṇ',
        entityIds: ['VOC-0029'],
        provenanceKind: 'source-attested',
      },
    }),
    teach({
      id: 'core-3-1-intro-4',
      concepts: ['vocabulary.numbers'],
      card: {
        gujarati: 'ચાર',
        english: 'four',
        transliteration: 'cār',
        entityIds: ['VOC-0034'],
        provenanceKind: 'source-attested',
      },
    }),
    teach({
      id: 'core-3-1-intro-7',
      concepts: ['vocabulary.numbers'],
      card: {
        gujarati: 'સાત',
        english: 'seven',
        transliteration: 'sāt',
        entityIds: ['VOC-0080'],
        provenanceKind: 'source-attested',
      },
    }),
    bank({
      id: 'core-3-1-say-saat',
      pedagogy: 'produce',
      concepts: ['vocabulary.numbers'],
      bankQuestionId: 'QST-0145',
      label: 'Say સાત',
    }),
    bank({
      id: 'core-3-1-people',
      pedagogy: 'use_in_context',
      concepts: ['vocabulary.numbers'],
      bankQuestionId: 'QST-0091',
      label: 'Lots of people',
    }),
    bank({
      id: 'core-3-1-review-gender-num',
      pedagogy: 'review',
      concepts: ['vocabulary.numbers', 'grammar.gender_nouns'],
      bankQuestionId: 'QST-0011',
      label: 'Number & noun review',
    }),
  ],
});

/** Time. */
export const LESSON_TIME: CourseLesson = lesson({
  id: 'core-3-2',
  title: 'Time',
  gujarati: 'સમય',
  objective: 'Talk about today, tomorrow/yesterday, and morning.',
  datasetLessonId: 'LSN-002',
  prerequisites: ['core-3-1'],
  teaches: ['VOC-0043', 'VOC-0044', 'VOC-0045', 'VOC-0087', 'VOC-0109', 'PHR-0009'],
  concepts: ['vocabulary.time'],
  activities: [
    teach({
      id: 'core-3-2-intro-aaje',
      concepts: ['vocabulary.time'],
      card: {
        gujarati: 'આજે',
        english: 'today',
        transliteration: 'āje',
        entityIds: ['VOC-0043'],
        provenanceKind: 'source-attested',
      },
    }),
    teach({
      id: 'core-3-2-intro-kale',
      concepts: ['vocabulary.time'],
      card: {
        gujarati: 'કાલે',
        english: 'yesterday / tomorrow (context decides)',
        transliteration: 'kāle',
        note: 'ગઈ કાલે makes “yesterday” explicit.',
        entityIds: ['VOC-0044', 'PHR-0009'],
        provenanceKind: 'source-attested',
      },
    }),
    teach({
      id: 'core-3-2-intro-savare',
      concepts: ['vocabulary.time'],
      card: {
        gujarati: 'સવારે',
        english: 'in the morning',
        transliteration: 'savāre',
        entityIds: ['VOC-0045'],
        provenanceKind: 'source-attested',
      },
    }),
    bank({
      id: 'core-3-2-say-aaje',
      pedagogy: 'produce',
      concepts: ['vocabulary.time'],
      bankQuestionId: 'QST-0081',
      label: 'Say આજે',
    }),
    bank({
      id: 'core-3-2-say-kale',
      pedagogy: 'produce',
      concepts: ['vocabulary.time'],
      bankQuestionId: 'QST-0082',
      label: 'Say કાલે',
    }),
    bank({
      id: 'core-3-2-say-savare',
      pedagogy: 'produce',
      concepts: ['vocabulary.time'],
      bankQuestionId: 'QST-0083',
      label: 'Say સવારે',
    }),
    bank({
      id: 'core-3-2-say-raja',
      pedagogy: 'produce',
      concepts: ['vocabulary.time'],
      bankQuestionId: 'QST-0196',
      label: 'Say રજા',
    }),
    bank({
      id: 'core-3-2-meaning-raja',
      pedagogy: 'recognize',
      concepts: ['vocabulary.time'],
      bankQuestionId: 'QST-0195',
      label: 'Meaning of રજા',
    }),
  ],
});

/** Places. */
export const LESSON_PLACES: CourseLesson = lesson({
  id: 'core-3-3',
  title: 'Places',
  gujarati: 'જગ્યા',
  objective: 'Name common places and talk about going somewhere.',
  datasetLessonId: 'LSN-002',
  prerequisites: ['core-3-2'],
  teaches: ['VOC-0025', 'VOC-0046', 'VOC-0079', 'VOC-0076', 'GRM-0016'],
  concepts: ['vocabulary.places'],
  activities: [
    teach({
      id: 'core-3-3-intro-house',
      concepts: ['vocabulary.places'],
      card: {
        gujarati: 'મકાન',
        english: 'house',
        transliteration: 'makān',
        entityIds: ['VOC-0025'],
        provenanceKind: 'source-attested',
      },
    }),
    teach({
      id: 'core-3-3-intro-market',
      concepts: ['vocabulary.places'],
      card: {
        gujarati: 'બજારમાં',
        english: 'in the bazaar / market',
        transliteration: 'bajārmāṁ',
        entityIds: ['VOC-0046'],
        provenanceKind: 'source-attested',
      },
    }),
    teach({
      id: 'core-3-3-intro-city',
      concepts: ['vocabulary.places'],
      card: {
        gujarati: 'શહેર',
        english: 'city',
        transliteration: 'śaher',
        note: 'Going to a place often uses a special “to go to” pattern.',
        entityIds: ['VOC-0079', 'GRM-0016'],
        provenanceKind: 'source-attested',
      },
    }),
    bank({
      id: 'core-3-3-go-rule',
      pedagogy: 'recognize',
      concepts: ['vocabulary.places'],
      bankQuestionId: 'QST-0069',
      label: 'Expressing “to go to”',
    }),
    bank({
      id: 'core-3-3-say-bazaar',
      pedagogy: 'produce',
      concepts: ['vocabulary.places'],
      bankQuestionId: 'QST-0084',
      label: 'Say બજારમાં',
    }),
    bank({
      id: 'core-3-3-say-city',
      pedagogy: 'produce',
      concepts: ['vocabulary.places'],
      bankQuestionId: 'QST-0144',
      label: 'Say શહેર',
    }),
    bank({
      id: 'core-3-3-say-street',
      pedagogy: 'produce',
      concepts: ['vocabulary.places'],
      bankQuestionId: 'QST-0141',
      label: 'Say રસ્તામાં',
    }),
    bank({
      id: 'core-3-3-context',
      pedagogy: 'use_in_context',
      concepts: ['vocabulary.places'],
      bankQuestionId: 'QST-0101',
      label: 'Where are you going?',
    }),
  ],
});

/** Common objects. */
export const LESSON_OBJECTS: CourseLesson = lesson({
  id: 'core-3-4',
  title: 'Common Objects',
  gujarati: 'વસ્તુઓ',
  objective: 'Name everyday objects around you.',
  datasetLessonId: 'LSN-003',
  prerequisites: ['core-3-3'],
  teaches: ['VOC-0028', 'VOC-0031', 'VOC-0056', 'VOC-0075', 'PHR-0012'],
  concepts: ['vocabulary.objects'],
  activities: [
    teach({
      id: 'core-3-4-intro-table',
      concepts: ['vocabulary.objects'],
      card: {
        gujarati: 'મેજ',
        english: 'table',
        transliteration: 'mej',
        note: 'મેજ પર = on the table.',
        entityIds: ['VOC-0028', 'PHR-0012'],
        provenanceKind: 'source-attested',
      },
    }),
    teach({
      id: 'core-3-4-intro-chair',
      concepts: ['vocabulary.objects'],
      card: {
        gujarati: 'ખુરશી',
        english: 'chair',
        transliteration: 'khurśī',
        entityIds: ['VOC-0031'],
        provenanceKind: 'source-attested',
      },
    }),
    teach({
      id: 'core-3-4-intro-book',
      concepts: ['vocabulary.objects'],
      card: {
        gujarati: 'ચોપડી',
        english: 'book',
        transliteration: 'copḍī',
        entityIds: ['VOC-0056'],
        provenanceKind: 'source-attested',
      },
    }),
    teach({
      id: 'core-3-4-intro-thing',
      concepts: ['vocabulary.objects'],
      card: {
        gujarati: 'ચીજ',
        english: 'thing',
        transliteration: 'cīj',
        entityIds: ['VOC-0075'],
        provenanceKind: 'source-attested',
      },
    }),
    bank({
      id: 'core-3-4-say-cheej',
      pedagogy: 'produce',
      concepts: ['vocabulary.objects'],
      bankQuestionId: 'QST-0140',
      label: 'Say ચીજ',
    }),
    bank({
      id: 'core-3-4-whats-this',
      pedagogy: 'construct',
      concepts: ['vocabulary.objects', 'grammar.questions'],
      bankQuestionId: 'QST-0088',
      label: "Build: what's this?",
    }),
    bank({
      id: 'core-3-4-cheap',
      pedagogy: 'produce',
      concepts: ['vocabulary.objects'],
      bankQuestionId: 'QST-0139',
      label: 'Say સસ્તું',
    }),
  ],
});

/** Basic requests. */
export const LESSON_REQUESTS: CourseLesson = lesson({
  id: 'core-3-5',
  title: 'Basic Requests',
  gujarati: 'વિનંતી',
  objective: 'Make simple commands and polite requests.',
  datasetLessonId: 'LSN-003',
  prerequisites: ['core-3-4'],
  teaches: ['GRM-0021', 'PHR-0003'],
  concepts: ['grammar.commands'],
  activities: [
    teach({
      id: 'core-3-5-intro-rule',
      concepts: ['grammar.commands'],
      card: {
        gujarati: 'કૃપા કરીને…',
        english: 'please… (polite request framing)',
        note: 'Commands and requests have distinct polite vs blunt forms.',
        entityIds: ['GRM-0021'],
        provenanceKind: 'derived-pedagogical',
      },
    }),
    teach({
      id: 'core-3-5-intro-yes',
      concepts: ['grammar.commands', 'grammar.questions'],
      card: {
        gujarati: 'જી હા',
        english: 'yes (polite)',
        transliteration: 'jī hā',
        entityIds: ['PHR-0003'],
        provenanceKind: 'source-attested',
      },
    }),
    bank({
      id: 'core-3-5-rule',
      pedagogy: 'recognize',
      concepts: ['grammar.commands'],
      bankQuestionId: 'QST-0124',
      label: 'Commands & requests rule',
    }),
    bank({
      id: 'core-3-5-mistake',
      pedagogy: 'review',
      concepts: ['grammar.commands'],
      bankQuestionId: 'QST-0132',
      label: 'Avoid a request mistake',
    }),
    bank({
      id: 'core-3-5-bas',
      pedagogy: 'produce',
      concepts: ['grammar.commands', 'conversation.everyday'],
      bankQuestionId: 'QST-0076',
      label: 'Say બસ',
    }),
    bank({
      id: 'core-3-5-enough-rule',
      pedagogy: 'recognize',
      concepts: ['conversation.everyday'],
      bankQuestionId: 'QST-0065',
      label: "Recognize બસ! 'enough'",
    }),
  ],
});

/** Word order. */
export const LESSON_WORD_ORDER: CourseLesson = lesson({
  id: 'core-4-1',
  title: 'Gujarati Word Order',
  gujarati: 'વાક્ય',
  objective: 'Use SOV patterns and postpositions.',
  datasetLessonId: 'LSN-001',
  prerequisites: ['core-3-5'],
  teaches: ['GRM-0006', 'GRM-0011'],
  concepts: ['grammar.word_order'],
  activities: [
    teach({
      id: 'core-4-1-intro-sov',
      concepts: ['grammar.word_order'],
      card: {
        gujarati: 'હું ચા પીઉં છું',
        english: 'I drink tea (Subject–Object–Verb)',
        note: 'Gujarati is verb-final. Postpositions follow their noun.',
        entityIds: ['GRM-0006', 'GRM-0011'],
        provenanceKind: 'derived-pedagogical',
      },
    }),
    bank({
      id: 'core-4-1-pattern',
      pedagogy: 'recognize',
      concepts: ['grammar.word_order'],
      bankQuestionId: 'QST-0006',
      label: 'Basic sentence patterns',
    }),
    bank({
      id: 'core-4-1-postpositions',
      pedagogy: 'recognize',
      concepts: ['grammar.word_order'],
      bankQuestionId: 'QST-0064',
      label: 'Word order & postpositions',
    }),
    bank({
      id: 'core-4-1-mistake-pattern',
      pedagogy: 'review',
      concepts: ['grammar.word_order'],
      bankQuestionId: 'QST-0013',
      label: 'Sentence pattern pitfalls',
    }),
    bank({
      id: 'core-4-1-mistake-order',
      pedagogy: 'review',
      concepts: ['grammar.word_order'],
      bankQuestionId: 'QST-0074',
      label: 'Word-order pitfalls',
    }),
    bank({
      id: 'core-4-1-blank',
      pedagogy: 'recall',
      concepts: ['grammar.word_order'],
      bankQuestionId: 'QST-0054',
      label: 'Fill: verb-final order',
    }),
  ],
});

/** Common verbs. */
export const LESSON_VERBS: CourseLesson = lesson({
  id: 'core-4-2',
  title: 'Common Verbs',
  gujarati: 'ક્રિયા',
  objective: 'Use high-frequency present verb forms.',
  datasetLessonId: 'LSN-002',
  prerequisites: ['core-4-1'],
  teaches: ['GRM-0015', 'GRM-0022', 'VOC-0123'],
  concepts: ['grammar.present_tense'],
  activities: [
    teach({
      id: 'core-4-2-intro-eat',
      concepts: ['grammar.present_tense'],
      card: {
        gujarati: 'જમવું',
        english: 'to eat / to dine',
        transliteration: 'jamvuṁ',
        note: 'Infinitives often end in -વું. Irregular presents are common.',
        entityIds: ['VOC-0123', 'GRM-0015'],
        provenanceKind: 'source-attested',
      },
    }),
    bank({
      id: 'core-4-2-irregular',
      pedagogy: 'recognize',
      concepts: ['grammar.present_tense'],
      bankQuestionId: 'QST-0068',
      label: 'Irregular present forms',
    }),
    bank({
      id: 'core-4-2-more-irregular',
      pedagogy: 'recognize',
      concepts: ['grammar.present_tense'],
      bankQuestionId: 'QST-0125',
      label: 'More irregular presents',
    }),
    bank({
      id: 'core-4-2-mistake',
      pedagogy: 'review',
      concepts: ['grammar.present_tense'],
      bankQuestionId: 'QST-0133',
      label: 'Verb-form pitfalls',
    }),
    bank({
      id: 'core-4-2-transitive',
      pedagogy: 'use_in_context',
      concepts: ['grammar.present_tense'],
      bankQuestionId: 'QST-0246',
      label: 'Transitive vs intransitive',
    }),
  ],
});

/** Present tense. */
export const LESSON_PRESENT: CourseLesson = lesson({
  id: 'core-4-3',
  title: 'Present Tense',
  gujarati: 'વર્તમાન',
  objective: 'Describe present actions with continuous and indefinite forms.',
  datasetLessonId: 'LSN-002',
  prerequisites: ['core-4-2'],
  teaches: ['GRM-0014', 'GRM-0035'],
  concepts: ['grammar.present_tense'],
  activities: [
    teach({
      id: 'core-4-3-intro',
      concepts: ['grammar.present_tense'],
      card: {
        gujarati: 'હું … છું / રહ્યો છું',
        english: 'I … / I am …-ing',
        note: 'Present continuous and present indefinite are both common.',
        entityIds: ['GRM-0014'],
        provenanceKind: 'derived-pedagogical',
      },
    }),
    bank({
      id: 'core-4-3-rule',
      pedagogy: 'recognize',
      concepts: ['grammar.present_tense'],
      bankQuestionId: 'QST-0067',
      label: 'Present continuous vs indefinite',
    }),
    bank({
      id: 'core-4-3-habitual',
      pedagogy: 'recognize',
      concepts: ['grammar.present_tense'],
      bankQuestionId: 'QST-0243',
      label: 'Habitual present with હોવું',
    }),
    bank({
      id: 'core-4-3-mistake-habitual',
      pedagogy: 'review',
      concepts: ['grammar.present_tense'],
      bankQuestionId: 'QST-0251',
      label: 'Habitual-present pitfalls',
    }),
    bank({
      id: 'core-4-3-context',
      pedagogy: 'use_in_context',
      concepts: ['grammar.present_tense', 'vocabulary.places'],
      bankQuestionId: 'QST-0101',
      label: 'Present action in context',
    }),
  ],
});

/** Question words. */
export const LESSON_QUESTION_WORDS: CourseLesson = lesson({
  id: 'core-5-1',
  title: 'Question Words',
  gujarati: 'પ્રશ્ન',
  objective: 'Ask with કોણ / શું / ક્યાં and related forms.',
  datasetLessonId: 'LSN-002',
  prerequisites: ['core-4-3'],
  teaches: ['GRM-0009', 'GRM-0002'],
  concepts: ['grammar.questions'],
  activities: [
    teach({
      id: 'core-5-1-intro',
      concepts: ['grammar.questions'],
      card: {
        gujarati: 'શું? ક્યાં? કોણ?',
        english: 'what? where? who?',
        note: 'Interrogatives usually stay near the start or before the verb.',
        entityIds: ['GRM-0009'],
        provenanceKind: 'derived-pedagogical',
      },
    }),
    bank({
      id: 'core-5-1-rule',
      pedagogy: 'recognize',
      concepts: ['grammar.questions'],
      bankQuestionId: 'QST-0062',
      label: 'Interrogative words',
    }),
    bank({
      id: 'core-5-1-qa',
      pedagogy: 'recognize',
      concepts: ['grammar.questions'],
      bankQuestionId: 'QST-0002',
      label: 'Questions & answers',
    }),
    bank({
      id: 'core-5-1-mistake',
      pedagogy: 'review',
      concepts: ['grammar.questions'],
      bankQuestionId: 'QST-0072',
      label: 'Question-word pitfalls',
    }),
    bank({
      id: 'core-5-1-build',
      pedagogy: 'construct',
      concepts: ['grammar.questions'],
      bankQuestionId: 'QST-0088',
      label: "Build: what's this?",
    }),
    bank({
      id: 'core-5-1-where',
      pedagogy: 'construct',
      concepts: ['grammar.questions'],
      bankQuestionId: 'QST-0087',
      label: 'Build: where were you?',
    }),
  ],
});

/** Yes/No questions. */
export const LESSON_YES_NO: CourseLesson = lesson({
  id: 'core-5-2',
  title: 'Yes/No Questions',
  gujarati: 'હા / ના',
  objective: 'Form and answer yes/no questions.',
  datasetLessonId: 'LSN-001',
  prerequisites: ['core-5-1'],
  teaches: ['GRM-0002', 'PHR-0003', 'VOC-0003', 'PHR-0015'],
  concepts: ['grammar.questions'],
  activities: [
    teach({
      id: 'core-5-2-intro',
      concepts: ['grammar.questions'],
      card: {
        gujarati: 'તમે ભારતીય છો?',
        english: 'Are you Indian?',
        note: 'Yes/no questions often keep statement order with rising intonation / કે.',
        entityIds: ['GRM-0002'],
        provenanceKind: 'derived-pedagogical',
      },
    }),
    teach({
      id: 'core-5-2-answers',
      concepts: ['grammar.questions'],
      card: {
        gujarati: 'જી હા / ના',
        english: 'yes (polite) / no',
        entityIds: ['PHR-0003', 'VOC-0003'],
        provenanceKind: 'source-attested',
      },
    }),
    bank({
      id: 'core-5-2-build',
      pedagogy: 'construct',
      concepts: ['grammar.questions'],
      bankQuestionId: 'QST-0030',
      label: 'Build: are you Indian?',
    }),
    bank({
      id: 'core-5-2-match',
      pedagogy: 'use_in_context',
      concepts: ['grammar.questions'],
      bankQuestionId: 'QST-0039',
      label: 'Match a yes/no exchange',
    }),
    bank({
      id: 'core-5-2-say-no',
      pedagogy: 'produce',
      concepts: ['grammar.questions', 'grammar.negation'],
      bankQuestionId: 'QST-0018',
      label: 'Say ના',
    }),
    bank({
      id: 'core-5-2-mistake',
      pedagogy: 'review',
      concepts: ['grammar.questions'],
      bankQuestionId: 'QST-0009',
      label: 'Q&A pitfalls',
    }),
  ],
});

/** Negation. */
export const LESSON_NEGATION: CourseLesson = lesson({
  id: 'core-5-3',
  title: 'Negation',
  gujarati: 'નથી',
  objective: 'Negate simple statements with નથી / ન / નહિ.',
  datasetLessonId: 'LSN-003',
  prerequisites: ['core-5-2'],
  teaches: ['GRM-0020', 'VOC-0004', 'PHR-0010'],
  concepts: ['grammar.negation'],
  activities: [
    teach({
      id: 'core-5-3-intro',
      concepts: ['grammar.negation'],
      card: {
        gujarati: 'નથી',
        english: '(am/is/are) not',
        transliteration: 'nathī',
        note: 'નથી is the everyday negative of છે / છું / છો patterns.',
        entityIds: ['VOC-0004', 'GRM-0020'],
        provenanceKind: 'source-attested',
      },
    }),
    teach({
      id: 'core-5-3-past-neg',
      concepts: ['grammar.negation'],
      card: {
        gujarati: 'ન હતું',
        english: 'was not',
        entityIds: ['PHR-0010', 'GRM-0020'],
        provenanceKind: 'source-attested',
      },
    }),
    bank({
      id: 'core-5-3-rule',
      pedagogy: 'recognize',
      concepts: ['grammar.negation'],
      bankQuestionId: 'QST-0123',
      label: 'Negatives rule',
    }),
    bank({
      id: 'core-5-3-mistake',
      pedagogy: 'review',
      concepts: ['grammar.negation'],
      bankQuestionId: 'QST-0131',
      label: 'Negation pitfalls',
    }),
    bank({
      id: 'core-5-3-say',
      pedagogy: 'produce',
      concepts: ['grammar.negation'],
      bankQuestionId: 'QST-0019',
      label: 'Say નથી',
    }),
    bank({
      id: 'core-5-3-context',
      pedagogy: 'use_in_context',
      concepts: ['grammar.negation'],
      bankQuestionId: 'QST-0147',
      label: "Build: my wife doesn't like…",
    }),
  ],
});

/** Food & drink. */
export const LESSON_FOOD: CourseLesson = lesson({
  id: 'core-6-1',
  title: 'Food & Drink',
  gujarati: 'ભોજન',
  objective: 'Talk about tea, water, and everyday food.',
  datasetLessonId: 'LSN-005',
  prerequisites: ['core-5-3'],
  teaches: ['VOC-0048', 'VOC-0054', 'VOC-0124', 'VOC-0125', 'VOC-0131'],
  concepts: ['vocabulary.food'],
  activities: [
    teach({
      id: 'core-6-1-tea',
      concepts: ['vocabulary.food'],
      card: {
        gujarati: 'ચા',
        english: 'tea',
        transliteration: 'cā',
        entityIds: ['VOC-0048'],
        provenanceKind: 'source-attested',
      },
    }),
    teach({
      id: 'core-6-1-water',
      concepts: ['vocabulary.food'],
      card: {
        gujarati: 'પાણી',
        english: 'water',
        transliteration: 'pāṇī',
        entityIds: ['VOC-0054'],
        provenanceKind: 'source-attested',
      },
    }),
    teach({
      id: 'core-6-1-food',
      concepts: ['vocabulary.food'],
      card: {
        gujarati: 'ખાવાનું / ખોરાક',
        english: 'food',
        entityIds: ['VOC-0125', 'VOC-0124'],
        provenanceKind: 'source-attested',
      },
    }),
    bank({
      id: 'core-6-1-thali',
      pedagogy: 'produce',
      concepts: ['vocabulary.food'],
      bankQuestionId: 'QST-0265',
      label: 'Say થાળી',
    }),
    bank({
      id: 'core-6-1-hotel',
      pedagogy: 'produce',
      concepts: ['vocabulary.food', 'vocabulary.places'],
      bankQuestionId: 'QST-0259',
      label: 'Say હોટેલ',
    }),
    bank({
      id: 'core-6-1-context',
      pedagogy: 'use_in_context',
      concepts: ['vocabulary.food', 'grammar.needs'],
      bankQuestionId: 'QST-0266',
      label: 'I want some new clothes',
    }),
  ],
});

/** Wants & needs. */
export const LESSON_WANTS: CourseLesson = lesson({
  id: 'core-6-2',
  title: 'Wants & Needs',
  gujarati: 'જોઈએ',
  objective: 'Express wants and needs with જોઈએ / જરૂર.',
  datasetLessonId: 'LSN-005',
  prerequisites: ['core-6-1'],
  teaches: ['GRM-0033', 'GRM-0037'],
  concepts: ['grammar.needs'],
  activities: [
    teach({
      id: 'core-6-2-intro',
      concepts: ['grammar.needs'],
      card: {
        gujarati: 'મને … જોઈએ',
        english: 'I need / want …',
        note: 'જોઈએ marks necessity or wanting with an experiencer.',
        entityIds: ['GRM-0033'],
        provenanceKind: 'derived-pedagogical',
      },
    }),
    bank({
      id: 'core-6-2-rule',
      pedagogy: 'recognize',
      concepts: ['grammar.needs'],
      bankQuestionId: 'QST-0241',
      label: 'Need & wanting rule',
    }),
    bank({
      id: 'core-6-2-more',
      pedagogy: 'recognize',
      concepts: ['grammar.needs'],
      bankQuestionId: 'QST-0245',
      label: 'More on જોઈએ',
    }),
    bank({
      id: 'core-6-2-mistake',
      pedagogy: 'review',
      concepts: ['grammar.needs'],
      bankQuestionId: 'QST-0249',
      label: 'Need/want pitfalls',
    }),
    bank({
      id: 'core-6-2-build',
      pedagogy: 'construct',
      concepts: ['grammar.needs'],
      bankQuestionId: 'QST-0266',
      label: 'Build: I want new clothes',
    }),
    bank({
      id: 'core-6-2-build-need',
      pedagogy: 'construct',
      concepts: ['grammar.needs'],
      bankQuestionId: 'QST-0267',
      label: 'Build: things I need',
    }),
  ],
});

/** Directions. */
export const LESSON_DIRECTIONS: CourseLesson = lesson({
  id: 'core-6-3',
  title: 'Directions',
  gujarati: 'દિશા',
  objective: 'Ask for and talk about going places.',
  datasetLessonId: 'LSN-002',
  prerequisites: ['core-6-2'],
  teaches: ['GRM-0016', 'VOC-0076', 'VOC-0046'],
  concepts: ['vocabulary.places', 'grammar.questions'],
  activities: [
    teach({
      id: 'core-6-3-intro',
      concepts: ['vocabulary.places'],
      card: {
        gujarati: 'તમે ક્યાં જાઓ છો?',
        english: 'Where are you going?',
        note: 'Combine place words with the “go to” pattern.',
        entityIds: ['GRM-0016', 'GRM-0009'],
        provenanceKind: 'derived-pedagogical',
      },
    }),
    bank({
      id: 'core-6-3-go-rule',
      pedagogy: 'recognize',
      concepts: ['vocabulary.places'],
      bankQuestionId: 'QST-0069',
      label: 'Going to a place',
    }),
    bank({
      id: 'core-6-3-street',
      pedagogy: 'produce',
      concepts: ['vocabulary.places'],
      bankQuestionId: 'QST-0141',
      label: 'Say રસ્તામાં',
    }),
    bank({
      id: 'core-6-3-airport',
      pedagogy: 'produce',
      concepts: ['vocabulary.places'],
      bankQuestionId: 'QST-0264',
      label: 'Say વિમાનમથક',
    }),
    bank({
      id: 'core-6-3-context',
      pedagogy: 'use_in_context',
      concepts: ['vocabulary.places', 'grammar.questions'],
      bankQuestionId: 'QST-0101',
      label: 'Where are you going now?',
    }),
  ],
});

/** Common conversations. */
export const LESSON_CONVERSATIONS: CourseLesson = lesson({
  id: 'core-6-4',
  title: 'Common Conversations',
  gujarati: 'વાતચીત',
  objective: 'Hold short everyday exchanges.',
  datasetLessonId: 'LSN-002',
  prerequisites: ['core-6-3'],
  teaches: ['PHR-0013', 'PHR-0014', 'GRM-0017', 'GRM-0012'],
  concepts: ['conversation.everyday'],
  activities: [
    teach({
      id: 'core-6-4-intro-news',
      concepts: ['conversation.everyday'],
      card: {
        gujarati: 'શું ખબર છે?',
        english: "what's new?",
        entityIds: ['PHR-0013'],
        provenanceKind: 'source-attested',
      },
    }),
    teach({
      id: 'core-6-4-intro-reply',
      concepts: ['conversation.everyday'],
      card: {
        gujarati: 'ખાસ કંઈ નહિ',
        english: 'nothing special',
        entityIds: ['PHR-0014'],
        provenanceKind: 'source-attested',
      },
    }),
    bank({
      id: 'core-6-4-idioms',
      pedagogy: 'recognize',
      concepts: ['conversation.everyday'],
      bankQuestionId: 'QST-0070',
      label: 'Idioms & exclamations',
    }),
    bank({
      id: 'core-6-4-bas',
      pedagogy: 'recognize',
      concepts: ['conversation.everyday'],
      bankQuestionId: 'QST-0065',
      label: "બસ! 'enough'",
    }),
    bank({
      id: 'core-6-4-say-saru',
      pedagogy: 'produce',
      concepts: ['conversation.everyday'],
      bankQuestionId: 'QST-0085',
      label: 'Say સારું!',
    }),
    bank({
      id: 'core-6-4-help',
      pedagogy: 'produce',
      concepts: ['conversation.everyday'],
      bankQuestionId: 'QST-0258',
      label: 'Say મદદ',
    }),
    bank({
      id: 'core-6-4-maybe',
      pedagogy: 'produce',
      concepts: ['conversation.everyday'],
      bankQuestionId: 'QST-0257',
      label: 'Say કદાચ',
    }),
  ],
});

/** Past tense (Stage 3 opener). */
export const LESSON_PAST: CourseLesson = lesson({
  id: 'core-7-1',
  title: 'Talk About the Past',
  gujarati: 'ભૂતકાળ',
  objective: 'Describe past states with હતો / હતી / હતું.',
  datasetLessonId: 'LSN-002',
  prerequisites: ['core-6-4'],
  teaches: ['GRM-0008'],
  concepts: ['grammar.past_tense'],
  activities: [
    teach({
      id: 'core-7-1-intro',
      concepts: ['grammar.past_tense'],
      card: {
        gujarati: 'હું ઘરે હતો',
        english: 'I was at home',
        note: 'Past of હોવું agrees with the speaker/topic.',
        entityIds: ['GRM-0008'],
        provenanceKind: 'derived-pedagogical',
      },
    }),
    bank({
      id: 'core-7-1-rule',
      pedagogy: 'recognize',
      concepts: ['grammar.past_tense'],
      bankQuestionId: 'QST-0061',
      label: 'Past of હોવું',
    }),
    bank({
      id: 'core-7-1-mistake',
      pedagogy: 'review',
      concepts: ['grammar.past_tense'],
      bankQuestionId: 'QST-0071',
      label: 'Past-tense pitfalls',
    }),
    bank({
      id: 'core-7-1-say-hata',
      pedagogy: 'produce',
      concepts: ['grammar.past_tense'],
      bankQuestionId: 'QST-0079',
      label: 'Say હતા',
    }),
    bank({
      id: 'core-7-1-build',
      pedagogy: 'construct',
      concepts: ['grammar.past_tense'],
      bankQuestionId: 'QST-0086',
      label: 'Build: I was at home',
    }),
    bank({
      id: 'core-7-1-match',
      pedagogy: 'use_in_context',
      concepts: ['grammar.past_tense'],
      bankQuestionId: 'QST-0096',
      label: 'Match past exchanges',
    }),
    bank({
      id: 'core-7-1-blank',
      pedagogy: 'recall',
      concepts: ['grammar.past_tense'],
      bankQuestionId: 'QST-0111',
      label: 'Fill: past agreement',
    }),
  ],
});

/** Future tense. */
export const LESSON_FUTURE: CourseLesson = lesson({
  id: 'core-8-1',
  title: 'Talk About the Future',
  gujarati: 'ભવિષ્ય',
  objective: 'Talk about plans with the future tense.',
  datasetLessonId: 'LSN-004',
  prerequisites: ['core-7-1'],
  teaches: ['GRM-0026'],
  concepts: ['grammar.future_tense'],
  activities: [
    teach({
      id: 'core-8-1-intro',
      concepts: ['grammar.future_tense'],
      card: {
        gujarati: 'આપણે જઈશું',
        english: 'we shall go',
        note: 'Future endings mark person; આપણે takes -ઈશું style forms.',
        entityIds: ['GRM-0026'],
        provenanceKind: 'derived-pedagogical',
      },
    }),
    bank({
      id: 'core-8-1-rule',
      pedagogy: 'recognize',
      concepts: ['grammar.future_tense'],
      bankQuestionId: 'QST-0181',
      label: 'Future tense rule',
    }),
    bank({
      id: 'core-8-1-mistake',
      pedagogy: 'review',
      concepts: ['grammar.future_tense'],
      bankQuestionId: 'QST-0188',
      label: 'Future pitfalls',
    }),
    bank({
      id: 'core-8-1-say',
      pedagogy: 'produce',
      concepts: ['grammar.future_tense'],
      bankQuestionId: 'QST-0198',
      label: 'Say આવશે',
    }),
    bank({
      id: 'core-8-1-build-go',
      pedagogy: 'construct',
      concepts: ['grammar.future_tense'],
      bankQuestionId: 'QST-0206',
      label: 'Build: we shall go',
    }),
    bank({
      id: 'core-8-1-build-do',
      pedagogy: 'construct',
      concepts: ['grammar.future_tense'],
      bankQuestionId: 'QST-0207',
      label: 'Build: what shall we do?',
    }),
  ],
});

/** Describe people/places/things. */
export const LESSON_DESCRIBE: CourseLesson = lesson({
  id: 'core-9-1',
  title: 'Describe People, Places & Things',
  gujarati: 'વર્ણન',
  objective: 'Use descriptive adjectives with correct agreement.',
  datasetLessonId: 'LSN-001',
  prerequisites: ['core-8-1'],
  teaches: ['GRM-0005', 'VOC-0009', 'GRM-0039'],
  concepts: ['grammar.gender_agreement'],
  activities: [
    teach({
      id: 'core-9-1-intro',
      concepts: ['grammar.gender_agreement'],
      card: {
        gujarati: 'નાનો / નાની / નાનું',
        english: 'small (m/f/n)',
        note: 'Variable adjectives change ending to match the noun.',
        entityIds: ['GRM-0005', 'VOC-0009'],
        provenanceKind: 'derived-pedagogical',
      },
    }),
    bank({
      id: 'core-9-1-adj-rule',
      pedagogy: 'recognize',
      concepts: ['grammar.gender_agreement'],
      bankQuestionId: 'QST-0005',
      label: 'Adjective agreement',
    }),
    bank({
      id: 'core-9-1-say-nano',
      pedagogy: 'produce',
      concepts: ['grammar.gender_agreement'],
      bankQuestionId: 'QST-0024',
      label: 'Say નાનો',
    }),
    bank({
      id: 'core-9-1-adverb-adj',
      pedagogy: 'recognize',
      concepts: ['grammar.gender_agreement'],
      bankQuestionId: 'QST-0247',
      label: 'Adjectives as adverbs',
    }),
    bank({
      id: 'core-9-1-mistake',
      pedagogy: 'review',
      concepts: ['grammar.gender_agreement'],
      bankQuestionId: 'QST-0012',
      label: 'Agreement pitfalls',
    }),
    bank({
      id: 'core-9-1-stem',
      pedagogy: 'use_in_context',
      concepts: ['grammar.gender_agreement', 'grammar.word_order'],
      bankQuestionId: 'QST-0066',
      label: 'Stem & base forms',
    }),
  ],
});

export const EXPANDED_LESSONS = {
  LESSON_INTRODUCE,
  LESSON_FAMILY,
  LESSON_POSSESSION,
  LESSON_NUMBERS,
  LESSON_TIME,
  LESSON_PLACES,
  LESSON_OBJECTS,
  LESSON_REQUESTS,
  LESSON_WORD_ORDER,
  LESSON_VERBS,
  LESSON_PRESENT,
  LESSON_QUESTION_WORDS,
  LESSON_YES_NO,
  LESSON_NEGATION,
  LESSON_FOOD,
  LESSON_WANTS,
  LESSON_DIRECTIONS,
  LESSON_CONVERSATIONS,
  LESSON_PAST,
  LESSON_FUTURE,
  LESSON_DESCRIBE,
} as const;
