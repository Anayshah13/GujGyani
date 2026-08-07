/**
 * Pronunciation scoring — ported from old_website/gujarati-tutor2/lib/speech.ts
 * Gemini TTS/STT live in src/services/gemini and the useTts / useStt hooks.
 */

/** Character multiset overlap score in [0, 1]. Exact match → 1. */
export const scorePronunciation = (expected: string, got: string): number => {
  const a = expected.toLowerCase().trim();
  const b = got.toLowerCase().trim();
  if (a === b) return 1.0;
  if (a.length === 0 || b.length === 0) return 0;
  const longer = a.length > b.length ? a : b;
  const shorter = a.length > b.length ? b : a;
  let matches = 0;
  const longerArr = longer.split('');
  shorter.split('').forEach((char) => {
    const idx = longerArr.indexOf(char);
    if (idx !== -1) {
      matches++;
      longerArr.splice(idx, 1);
    }
  });
  return matches / longer.length;
};

/** Correct if similarity ≥ 0.75 (same threshold as the web prototype). */
export const isPronunciationCorrect = (expected: string, got: string): boolean =>
  scorePronunciation(expected, got) >= 0.75;

/** Soft "almost" band used by the web UI for a single retry. */
export const isPronunciationAlmost = (expected: string, got: string): boolean => {
  const score = scorePronunciation(expected, got);
  return score >= 0.5 && score < 0.75;
};
