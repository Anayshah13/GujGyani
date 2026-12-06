import {
  getBundledDemoAssetModule,
  hasBundledDemoTts,
  resolveBundledDemoSpeech,
} from './bundledDemoTts';
import {
  SARVAM_TTS_VOICES,
  SarvamConfigError,
  getSarvamApiBase,
  getSarvamApiKey,
  getTtsModel,
  languageCode,
  type SpeechLang,
} from './config';
import { buildTtsCacheKey, getOrLoadTts, hashKey } from './ttsCache';
import { base64ToBytes } from './base64';

export type VoiceGender = 'male' | 'female';

export type TtsResult = {
  wavBytes: Uint8Array;
  mimeType: 'audio/wav';
  model: string;
  voice: string;
  gender: VoiceGender;
  /** Metro asset module when served from bundled demo cache. */
  assetModule?: number;
};

type TtsResponse = {
  request_id?: string | null;
  audios?: string[];
  error?: { message?: string; code?: string };
};

/** Pick a stable voice for a phrase so cache keys stay consistent across replays. */
function pickVoice(
  text: string,
  preferredGender?: VoiceGender
): { gender: VoiceGender; voice: string } {
  const seed = Number.parseInt(hashKey(text), 16);
  const gender: VoiceGender =
    preferredGender ?? (seed % 2 === 0 ? 'male' : 'female');
  const pool = SARVAM_TTS_VOICES[gender];
  const voice = pool[seed % pool.length]!;
  return { gender, voice };
}

async function fetchSpeechFromApi(
  cleanText: string,
  lang: SpeechLang,
  model: string,
  voice: string,
  gender: VoiceGender
): Promise<TtsResult> {
  const apiKey = getSarvamApiKey();
  if (!apiKey) throw new SarvamConfigError();

  const res = await fetch(`${getSarvamApiBase()}/text-to-speech`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-subscription-key': apiKey,
    },
    body: JSON.stringify({
      text: cleanText,
      language_code: languageCode(lang),
      speaker: voice,
      model,
      output_audio_codec: 'wav',
      pace: 1.0,
    }),
  });

  const json = (await res.json()) as TtsResponse;
  if (!res.ok || json.error) {
    throw new Error(json.error?.message || `TTS HTTP ${res.status}`);
  }

  const audioB64 = json.audios?.join('') ?? '';
  if (!audioB64) {
    throw new Error('No audio returned from Sarvam TTS');
  }

  return {
    wavBytes: base64ToBytes(audioB64),
    mimeType: 'audio/wav',
    model,
    voice,
    gender,
  };
}

/**
 * Generate speech audio via bundled demo cache → disk cache → Sarvam API.
 * Bundled hits work fully offline (no API key required).
 */
export async function generateSpeech(
  text: string,
  opts?: { lang?: SpeechLang; preferredGender?: VoiceGender }
): Promise<TtsResult> {
  const cleanText = text.trim();
  if (!cleanText) throw new Error('Nothing to speak');

  const lang = opts?.lang ?? 'gu';
  const preferredGender = opts?.preferredGender;

  const bundledModule = getBundledDemoAssetModule(cleanText, {
    lang,
    preferredGender,
  });
  if (bundledModule != null) {
    const bundled = resolveBundledDemoSpeech(cleanText, {
      lang,
      preferredGender,
    });
    if (bundled) return bundled;
  }

  const apiKey = getSarvamApiKey();
  if (!apiKey) {
    if (hasBundledDemoTts(cleanText, { lang, preferredGender })) {
      throw new Error('Bundled TTS failed to load');
    }
    throw new SarvamConfigError();
  }

  const model = getTtsModel();
  const { gender, voice } = pickVoice(cleanText, preferredGender);
  const genderKey = preferredGender ?? 'auto';
  const cacheKey = buildTtsCacheKey({
    text: cleanText,
    lang,
    model,
    genderKey,
  });

  return getOrLoadTts(cacheKey, () =>
    fetchSpeechFromApi(cleanText, lang, model, voice, gender)
  );
}
