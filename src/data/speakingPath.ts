/**
 * Structured speaking path — listen & repeat phrases by stage.
 */

export type SpeakPhrase = {
  id: string;
  title: string;
  gujarati: string;
  romanization: string;
  meaning: string;
  tip: string;
};

export type SpeakStage = {
  id: string;
  title: string;
  subtitle: string;
  phrases: SpeakPhrase[];
};

export const SPEAK_SCORE_HINT = "Speak clearly — we'll score your pronunciation";

export const SPEAK_PATH: SpeakStage[] = [
  {
    id: 'greetings',
    title: 'Greetings',
    subtitle: 'Say hello the Gujarati way',
    phrases: [
      {
        id: 'speak-kem-cho',
        title: 'How are you?',
        gujarati: 'કેમ છો?',
        romanization: 'Kem cho?',
        meaning: 'How are you?',
        tip: "In છો the 'chh' is aspirated — push a little breath out after the 'ch'.",
      },
      {
        id: 'speak-namaste',
        title: 'Hello',
        gujarati: 'નમસ્તે',
        romanization: 'Namaste',
        meaning: 'Hello / greetings',
        tip: 'Stress the middle syllable: na-MAS-te. Keep both hands soft if you gesture.',
      },
      {
        id: 'speak-tame-kem-cho',
        title: 'How are you? (polite)',
        gujarati: 'તમે કેમ છો?',
        romanization: 'Tame kem cho?',
        meaning: 'How are you? (polite / to elders)',
        tip: 'તમે is the polite “you”. Use this with people older than you.',
      },
      {
        id: 'speak-majama',
        title: 'I’m fine',
        gujarati: 'મજામાં છું',
        romanization: 'Majama chhun',
        meaning: 'I’m fine / doing well',
        tip: 'છું ends with a nasal “un” — don’t drop the final nasal sound.',
      },
      {
        id: 'speak-aavjo',
        title: 'Goodbye',
        gujarati: 'આવજો',
        romanization: 'Aavjo',
        meaning: 'Goodbye (come again)',
        tip: 'Literally “come again” — warm and common when leaving.',
      },
    ],
  },
  {
    id: 'politeness',
    title: 'Polite basics',
    subtitle: 'Thank you, sorry, please',
    phrases: [
      {
        id: 'speak-aabhar',
        title: 'Thank you',
        gujarati: 'આભાર',
        romanization: 'Aabhaar',
        meaning: 'Thank you',
        tip: 'Long aa in આ — open the mouth a little more than English “a”.',
      },
      {
        id: 'speak-maaf-karo',
        title: 'Sorry',
        gujarati: 'માફ કરો',
        romanization: 'Maaf karo',
        meaning: 'Sorry / excuse me',
        tip: 'કરો is soft — don’t harden the “r” like English “car”.',
      },
      {
        id: 'speak-krupa-karine',
        title: 'Please',
        gujarati: 'કૃપા કરીને',
        romanization: 'Krupa karine',
        meaning: 'Please',
        tip: 'કૃ starts with a light “kr” — keep it quick, not two full syllables.',
      },
      {
        id: 'speak-ji-ha',
        title: 'Yes',
        gujarati: 'જી હા',
        romanization: 'Ji haan',
        meaning: 'Yes (polite)',
        tip: 'જી adds respect. Use it with elders and strangers.',
      },
      {
        id: 'speak-na',
        title: 'No',
        gujarati: 'ના',
        romanization: 'Naa',
        meaning: 'No',
        tip: 'Long aa — hold it slightly longer than English “nah”.',
      },
    ],
  },
  {
    id: 'introduce',
    title: 'Introduce yourself',
    subtitle: 'Name, home, and meeting people',
    phrases: [
      {
        id: 'speak-maru-naam',
        title: 'My name is…',
        gujarati: 'મારું નામ છે',
        romanization: 'Maru naam che',
        meaning: 'My name is…',
        tip: 'Say your name after this: મારું નામ Anay છે.',
      },
      {
        id: 'speak-hu-chu',
        title: 'I am…',
        gujarati: 'હું છું',
        romanization: 'Hun chhun',
        meaning: 'I am…',
        tip: 'હું is “I”. The nasal at the end of છું is important.',
      },
      {
        id: 'speak-tamaru-naam',
        title: 'What is your name?',
        gujarati: 'તમારું નામ શું છે?',
        romanization: 'Tamaru naam shun che?',
        meaning: 'What is your name?',
        tip: 'શું = what. Keep the question rise at the end.',
      },
      {
        id: 'speak-madviya',
        title: 'Nice to meet you',
        gujarati: 'મળીને આનંદ થયો',
        romanization: 'Maline aanand thayo',
        meaning: 'Nice to meet you',
        tip: 'Break it into parts: મળીને · આનંદ · થયો.',
      },
      {
        id: 'speak-hu-gujarat-thi',
        title: 'I am from Gujarat',
        gujarati: 'હું ગુજરાતથી છું',
        romanization: 'Hun Gujarat-thi chhun',
        meaning: 'I am from Gujarat',
        tip: 'થી marks “from”. Swap in your city: મુંબઈથી, અમદાવાદથી…',
      },
    ],
  },
  {
    id: 'everyday',
    title: 'Everyday talk',
    subtitle: 'Useful lines for daily life',
    phrases: [
      {
        id: 'speak-mane-game-che',
        title: 'I like it',
        gujarati: 'મને ગમે છે',
        romanization: 'Mane game che',
        meaning: 'I like it',
        tip: 'મને is “to me” — Gujarati often frames likes this way.',
      },
      {
        id: 'speak-khabar-nathi',
        title: 'I don’t know',
        gujarati: 'ખબર નથી',
        romanization: 'Khabar nathi',
        meaning: 'I don’t know',
        tip: 'નથી is the negative of “is” — soft “th”, not a hard “t”.',
      },
      {
        id: 'speak-madad-karo',
        title: 'Help me',
        gujarati: 'મદદ કરો',
        romanization: 'Madad karo',
        meaning: 'Please help',
        tip: 'Both d’s in મદદ are soft dental sounds — tongue on the teeth.',
      },
      {
        id: 'speak-ketlu-che',
        title: 'How much is it?',
        gujarati: 'કેટલું છે?',
        romanization: 'Ketlu che?',
        meaning: 'How much is it?',
        tip: 'કેટલું = how much / how many. Useful at shops.',
      },
      {
        id: 'speak-samajayu-nathi',
        title: 'I don’t understand',
        gujarati: 'સમજાયું નથી',
        romanization: 'Samjayu nathi',
        meaning: 'I don’t understand',
        tip: 'Say it slowly the first times — સમ · જા · યું · નથી.',
      },
    ],
  },
];

export function getAllSpeakPhrases(): SpeakPhrase[] {
  return SPEAK_PATH.flatMap((stage) => stage.phrases);
}

export function getSpeakPhraseById(id: string): SpeakPhrase | undefined {
  return getAllSpeakPhrases().find((p) => p.id === id);
}

export function getNextSpeakPhrase(completedIds: Set<string>): SpeakPhrase | undefined {
  for (const phrase of getAllSpeakPhrases()) {
    if (!completedIds.has(phrase.id)) return phrase;
  }
  return undefined;
}

export function isSpeakPhraseUnlocked(_phraseId: string, _completedIds?: Set<string>): boolean {
  // All speak phrases are open — no sequential gating.
  return true;
}

export function getSpeakPhraseStatus(
  phraseId: string,
  completedIds: Set<string>,
  currentId: string | undefined
): 'completed' | 'current' | 'available' | 'locked' {
  if (completedIds.has(phraseId)) return 'completed';
  if (!isSpeakPhraseUnlocked(phraseId, completedIds)) return 'locked';
  if (phraseId === currentId) return 'current';
  return 'available';
}
