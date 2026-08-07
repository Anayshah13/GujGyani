import { base64ToBytes } from './base64';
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

export type VoiceGender = 'male' | 'female';

export type TtsResult = {
  wavBytes: Uint8Array;
  mimeType: 'audio/wav';
  model: string;
  voice: string;
  gender: VoiceGender;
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

/** Generate speech audio (WAV bytes) via Sarvam bulbul TTS, with local caching. */
export async function generateSpeech(
  text: string,
  opts?: { lang?: SpeechLang; preferredGender?: VoiceGender }
): Promise<TtsResult> {
  const apiKey = getSarvamApiKey();
  if (!apiKey) throw new SarvamConfigError();

  const cleanText = text.trim();
  if (!cleanText) throw new Error('Nothing to speak');

  const lang = opts?.lang ?? 'gu';
  const model = getTtsModel();
  const { gender, voice } = pickVoice(cleanText, opts?.preferredGender);
  const genderKey = opts?.preferredGender ?? 'auto';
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
