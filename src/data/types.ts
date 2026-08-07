/** Canonical GujGyani question types. */

/**
 * Multiple-choice.
 *
 * Recognize (Gujarati → meaning): set `gujaratiText` to the stimulus (shown + Hear).
 * Recall (meaning → Gujarati): leave `gujaratiText` empty — never put the answer
 * (or candidate forms) under the prompt; options alone carry the Gujarati.
 */
export interface TheoryQuestion {
  id: string;
  level: number;
  type: 'theory';
  question: string;
  /** Stimulus for recognize items only. Empty/omitted for recall (EN→GU) items. */
  gujaratiText?: string;
  options: [string, string, string, string];
  answer: string;
  explanation: string;
}

export interface PronunciationQuestion {
  id: string;
  level: number;
  type: 'pronunciation';
  question: string;
  gujaratiText: string;
  targetRomanized: string;
  explanation: string;
}

/**
 * Listen → arrange word chips.
 * `gujaratiText` is TTS only (never shown as the assembled answer).
 * `spokenText` is an optional English gloss — not the Gujarati sentence.
 */
export interface SentenceQuestion {
  id: string;
  level: number;
  type: 'sentence';
  question: string;
  gujaratiText: string;
  /** English gloss under the prompt. Do not put the Gujarati answer here. */
  spokenText: string;
  wordBlocks: string[];
  correctOrder: string[];
  explanation: string;
}

export interface TranslationPair {
  english: string;
  gujarati: string;
}

export interface TranslationQuestion {
  id: string;
  level: number;
  type: 'translation';
  question: string;
  pairs: TranslationPair[];
  explanation: string;
}

/**
 * Fill-in-the-blank. Show `sentenceWithBlank` only.
 * `gujaratiText` is the completed sentence for reference/feedback — not pre-answer TTS.
 */
export interface BlanksQuestion {
  id: string;
  level: number;
  type: 'blanks';
  question: string;
  sentenceWithBlank: string;
  /** Full sentence after the blank is filled (feedback / authoring). Not spoken before answer. */
  gujaratiText: string;
  answer: string;
  hints: string[];
  explanation: string;
}

export type Question =
  | TheoryQuestion
  | PronunciationQuestion
  | SentenceQuestion
  | TranslationQuestion
  | BlanksQuestion;

export type QuestionType = Question['type'];

/** Display metadata for the 40-level learning path */
export type LevelMeta = {
  level: number;
  title: string;
  gujarati: string;
  sectionId: SectionId;
};

export type SectionId = 'beginner' | 'elementary' | 'intermediate' | 'advanced';

export type CourseSection = {
  id: SectionId;
  title: string;
  subtitle: string;
  levelStart: number;
  levelEnd: number;
  color: string;
};
