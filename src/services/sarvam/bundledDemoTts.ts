/**
 * Bundled offline TTS for demo units:
 * Meet Someone, Me & My World, Describe People/Places/Things.
 */

import { getTtsModel, type SpeechLang } from './config';
import {
  BUNDLED_DEMO_TTS,
  BUNDLED_DEMO_TTS_COUNT,
  type BundledDemoClip,
} from './bundledDemoTts.generated';
import { buildTtsCacheKey, hashKey } from './ttsCache';

export { BUNDLED_DEMO_TTS_COUNT };

type Gender = 'male' | 'female';

export function getBundledDemoClip(
  text: string,
  opts?: { lang?: SpeechLang; preferredGender?: Gender }
): BundledDemoClip | null {
  const clean = text.trim();
  if (!clean) return null;
  const lang = opts?.lang ?? 'gu';
  if (lang !== 'gu') return null;
  const model = getTtsModel();
  const genderKey = opts?.preferredGender ?? 'auto';
  const key = buildTtsCacheKey({
    text: clean,
    lang,
    model,
    genderKey,
  });
  return BUNDLED_DEMO_TTS[hashKey(key)] ?? null;
}

export function hasBundledDemoTts(
  text: string,
  opts?: { lang?: SpeechLang; preferredGender?: Gender }
): boolean {
  return getBundledDemoClip(text, opts) != null;
}

/** Asset module for direct expo-audio playback (offline, no network). */
export function getBundledDemoAssetModule(
  text: string,
  opts?: { lang?: SpeechLang; preferredGender?: Gender }
): number | null {
  return getBundledDemoClip(text, opts)?.module ?? null;
}

export type BundledTtsResult = {
  wavBytes: Uint8Array;
  mimeType: 'audio/wav';
  model: string;
  voice: string;
  gender: Gender;
  assetModule: number;
};

/** Resolve a bundled demo clip for offline playback via assetModule. */
export function resolveBundledDemoSpeech(
  text: string,
  opts?: { lang?: SpeechLang; preferredGender?: Gender }
): BundledTtsResult | null {
  const clip = getBundledDemoClip(text, opts);
  if (!clip) return null;
  return {
    wavBytes: new Uint8Array(0),
    mimeType: 'audio/wav',
    model: getTtsModel(),
    voice: clip.voice,
    gender: clip.gender,
    assetModule: clip.module,
  };
}
