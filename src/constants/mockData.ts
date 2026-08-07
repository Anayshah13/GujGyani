/** UI-only mock constants. Curriculum/skills live in src/data. */

export type PracticeItem = {
  id: string;
  title: string;
  description: string;
  meta: string;
  icon: 'weak' | 'revision' | 'alphabet' | 'government';
  accent: string;
};

export type Achievement = {
  id: string;
  title: string;
  description: string;
  earned: boolean;
};

export type ChatMessage = {
  id: string;
  role: 'user' | 'tutor';
  text: string;
};

export const MOCK_USER = {
  name: 'Anay',
} as const;

/** Decorative header counters — live values come from progressStore. */
export const HEADER_STATS = {
  streak: 0,
  gems: 0,
} as const;

export const PRACTICE_ITEMS: PracticeItem[] = [
  {
    id: 'weak',
    title: 'Review weak skills',
    description: 'Practice your lowest skill scores',
    meta: '5 QUESTIONS',
    icon: 'weak',
    accent: '#C53B3B',
  },
  {
    id: 'revision',
    title: 'Daily revision',
    description: 'Short spaced review drills',
    meta: '5 QUESTIONS',
    icon: 'revision',
    accent: '#14707A',
  },
  {
    id: 'alphabet',
    title: 'Gujarati alphabet',
    description: 'Browse ક ખ ગ ઘ and more',
    meta: 'KAKKO · TAP TO EXPLORE',
    icon: 'alphabet',
    accent: '#C4840A',
  },
  {
    id: 'government',
    title: 'Government jobs',
    description: 'Career prep: nurse, police, GPSC / IAS',
    meta: '3 TRACKS · 10 QUESTIONS EACH',
    icon: 'government',
    accent: '#0C4A52',
  },
];

export const SPEAK_PROMPT = {
  gujarati: 'કેમ છો?',
  romanization: 'Kem cho?',
  meaning: 'How are you?',
  tip: "In છો the 'chh' is aspirated — push a little breath out after the 'ch'.",
  scoreHint: "Speak clearly — we'll score your pronunciation",
} as const;

export const TUTOR_SUGGESTIONS = [
  'How do I count to ten?',
  'Explain the કાકા vs કાકી difference',
  'Common polite phrases',
] as const;

export const TUTOR_MESSAGES: ChatMessage[] = [
  {
    id: '1',
    role: 'user',
    text: 'Why do we say "મારી બહેન"?',
  },
  {
    id: '2',
    role: 'tutor',
    text: 'Because "બહેન" (sister) is feminine, so the possessive form changes to "મારી" instead of "મારો".',
  },
  {
    id: '3',
    role: 'user',
    text: 'What about "મારો ભાઈ"?',
  },
  {
    id: '4',
    role: 'tutor',
    text: 'Exactly — "ભાઈ" is masculine, so we use "મારો". Gender agreement is one of the core building blocks of Gujarati.',
  },
];

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-lesson',
    title: 'First Level',
    description: 'Completed your first level',
    earned: false,
  },
  {
    id: 'streak-3',
    title: '3 Day Streak',
    description: 'Learned three days in a row',
    earned: false,
  },
  {
    id: 'first-sentence',
    title: 'First Gujarati Sentence',
    description: 'Built your first full sentence',
    earned: false,
  },
  {
    id: 'speak-10',
    title: 'Voice Explorer',
    description: 'Complete 10 speaking exercises',
    earned: false,
  },
];
