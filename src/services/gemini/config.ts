/**
 * Gemini client config for the Expo app.
 *
 * Expo only embeds env vars prefixed with EXPO_PUBLIC_ into the client bundle.
 * Using a public key in the app is convenient for the prototype but exposes it
 * to anyone who reverse-engineers the binary — proxy through a backend for production.
 */

export type SpeechLang = 'en' | 'gu';

const TTS_MODELS_DEFAULT = 'gemini-2.5-flash-preview-tts';
const STT_MODEL_DEFAULT = 'gemini-2.5-flash';

export function getGeminiApiKey(): string | null {
  const key = process.env.EXPO_PUBLIC_GEMINI_API_KEY?.trim();
  if (!key || key === 'your_key_here') return null;
  return key;
}

export function getTtsModels(): string[] {
  const raw = process.env.EXPO_PUBLIC_GEMINI_TTS_MODELS?.trim() || TTS_MODELS_DEFAULT;
  return raw
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean);
}

export function getSttModel(): string {
  return process.env.EXPO_PUBLIC_GEMINI_STT_MODEL?.trim() || STT_MODEL_DEFAULT;
}

export const GEMINI_TTS_VOICES = {
  male: ['Puck', 'Fenrir', 'Orus', 'Charon'],
  female: ['Kore', 'Leda', 'Aoede', 'Callirrhoe'],
} as const;

export function geminiGenerateUrl(model: string, apiKey: string): string {
  return `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;
}

export class GeminiConfigError extends Error {
  constructor(message = 'Gemini API key not configured. Set EXPO_PUBLIC_GEMINI_API_KEY in .env.') {
    super(message);
    this.name = 'GeminiConfigError';
  }
}
