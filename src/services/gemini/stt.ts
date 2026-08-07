import {
  GeminiConfigError,
  geminiGenerateUrl,
  getGeminiApiKey,
  getSttModel,
  type SpeechLang,
} from './config';

export type SttMode = 'gujarati' | 'romanized' | 'english';

export type SttResult = {
  text: string;
  model: string;
};

type GenerateContentResponse = {
  error?: { message?: string };
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
};

function transcriptPrompt(mode: SttMode, langHint: SpeechLang): string {
  if (mode === 'romanized') {
    return [
      'Transcribe the spoken Gujarati (or English) as Latin-script romanization only.',
      'Return a short phrase like "kem cho" — no Gujarati script, no quotes, no commentary.',
      'If silence or unintelligible, return an empty string.',
    ].join(' ');
  }
  if (mode === 'english' || langHint === 'en') {
    return [
      'Transcribe the speech in English.',
      'Return only the transcript text with no quotes or commentary.',
      'If silence or unintelligible, return an empty string.',
    ].join(' ');
  }
  return [
    'Transcribe the speech in Gujarati script (ગુજરાતી).',
    'Return only the transcript text with no quotes, labels, or commentary.',
    'If the speaker used English words, keep those in Latin script.',
    'If silence or unintelligible, return an empty string.',
  ].join(' ');
}

function cleanTranscript(raw: string): string {
  return raw
    .trim()
    .replace(/^["'`]+|["'`]+$/g, '')
    .replace(/^(transcript|transcription)\s*:\s*/i, '')
    .trim();
}

/** Transcribe recorded audio with Gemini multimodal audio understanding. */
export async function transcribeAudio(opts: {
  base64: string;
  mimeType: string;
  mode?: SttMode;
  lang?: SpeechLang;
}): Promise<SttResult> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) throw new GeminiConfigError();

  const model = getSttModel();
  const mode = opts.mode ?? 'gujarati';
  const lang = opts.lang ?? 'gu';

  const res = await fetch(geminiGenerateUrl(model, apiKey), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: transcriptPrompt(mode, lang) },
            {
              inlineData: {
                mimeType: opts.mimeType,
                data: opts.base64,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 256,
      },
    }),
  });

  const json = (await res.json()) as GenerateContentResponse;
  if (!res.ok || json.error) {
    throw new Error(json.error?.message || `STT HTTP ${res.status}`);
  }

  const text = cleanTranscript(
    json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? ''
  );

  return { text, model };
}
