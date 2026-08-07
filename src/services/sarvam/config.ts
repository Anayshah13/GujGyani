/**
 * Sarvam client config for the Expo app.
 *
 * Expo only embeds env vars prefixed with EXPO_PUBLIC_ into the client bundle.
 * Fine for local prototyping — proxy through a backend before shipping to stores.
 */

export type SpeechLang = 'en' | 'gu';

const TTS_MODEL_DEFAULT = 'bulbul:v3';
const STT_MODEL_DEFAULT = 'saaras:v3';
const API_BASE_DEFAULT = 'https://api.sarvam.ai';

export function getSarvamApiKey(): string | null {
  const key =
    process.env.EXPO_PUBLIC_SARVAM_API_KEY?.trim() ||
    process.env.SARVAM_API_KEY?.trim();
  if (!key || key === 'your_key_here') return null;
  return key;
}

export function getSarvamApiBase(): string {
  return process.env.EXPO_PUBLIC_SARVAM_API_BASE?.trim() || API_BASE_DEFAULT;
}

export function getTtsModel(): string {
  return process.env.EXPO_PUBLIC_SARVAM_TTS_MODEL?.trim() || TTS_MODEL_DEFAULT;
}

export function getSttModel(): string {
  return process.env.EXPO_PUBLIC_SARVAM_STT_MODEL?.trim() || STT_MODEL_DEFAULT;
}

export function languageCode(lang: SpeechLang): 'gu-IN' | 'en-IN' {
  return lang === 'en' ? 'en-IN' : 'gu-IN';
}

/** Gujarati-capable bulbul:v3 voices (docs list shubh / ishita for gu-IN). */
export const SARVAM_TTS_VOICES = {
  male: ['shubh', 'rahul', 'aditya'] as const,
  female: ['ishita', 'priya', 'neha'] as const,
};

export class SarvamConfigError extends Error {
  constructor(
    message = 'Sarvam API key not configured. Set EXPO_PUBLIC_SARVAM_API_KEY in .env.'
  ) {
    super(message);
    this.name = 'SarvamConfigError';
  }
}
