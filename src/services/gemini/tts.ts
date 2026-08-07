import {
  GEMINI_TTS_VOICES,
  GeminiConfigError,
  geminiGenerateUrl,
  getGeminiApiKey,
  getTtsModels,
  type SpeechLang,
} from './config';
import { pcmBase64ToWavBytes } from './pcmToWav';

export type VoiceGender = 'male' | 'female';

export type TtsResult = {
  wavBytes: Uint8Array;
  mimeType: 'audio/wav';
  model: string;
  voice: string;
  gender: VoiceGender;
};

type GenerateContentResponse = {
  error?: { message?: string };
  candidates?: Array<{
    content?: {
      parts?: Array<{ inlineData?: { data?: string; mimeType?: string } }>;
    };
  }>;
};

async function tryTtsModel(
  model: string,
  apiKey: string,
  text: string,
  lang: SpeechLang,
  voice: string,
  gender: VoiceGender
): Promise<TtsResult> {
  const languageInstruction =
    lang === 'gu'
      ? 'Speak naturally in Gujarati (gu-IN) with clear diction and neutral pace.'
      : 'Speak naturally in English (en-US) with clear diction and neutral pace.';

  const res = await fetch(geminiGenerateUrl(model, apiKey), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: `${languageInstruction}\n\nText to speak:\n${text}` }],
        },
      ],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: voice,
            },
          },
        },
      },
    }),
  });

  const json = (await res.json()) as GenerateContentResponse;
  if (!res.ok || json.error) {
    throw new Error(json.error?.message || `TTS HTTP ${res.status}`);
  }

  const inline = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
  if (!inline?.data) {
    throw new Error('No audio returned from Gemini TTS');
  }

  const mimeType = inline.mimeType || 'audio/L16;rate=24000';
  return {
    wavBytes: pcmBase64ToWavBytes(inline.data, mimeType),
    mimeType: 'audio/wav',
    model,
    voice,
    gender,
  };
}

/** Generate speech audio (WAV bytes) via Gemini TTS models. */
export async function generateSpeech(
  text: string,
  opts?: { lang?: SpeechLang; preferredGender?: VoiceGender }
): Promise<TtsResult> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) throw new GeminiConfigError();

  const cleanText = text.trim();
  if (!cleanText) throw new Error('Nothing to speak');

  const gender: VoiceGender =
    opts?.preferredGender ?? (Math.random() < 0.5 ? 'male' : 'female');
  const voicePool = GEMINI_TTS_VOICES[gender];
  const voice = voicePool[Math.floor(Math.random() * voicePool.length)];
  const lang = opts?.lang ?? 'gu';

  const errors: string[] = [];
  for (const model of getTtsModels()) {
    try {
      return await tryTtsModel(model, apiKey, cleanText, lang, voice, gender);
    } catch (e) {
      errors.push(`${model}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  throw new Error(errors[0] || 'Gemini TTS failed');
}
