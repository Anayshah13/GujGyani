import {
  SarvamConfigError,
  getSarvamApiBase,
  getSarvamApiKey,
  getSttModel,
  languageCode,
  type SpeechLang,
} from './config';

export type SttMode = 'gujarati' | 'romanized' | 'english';

export type SttResult = {
  text: string;
  model: string;
};

type SttResponse = {
  request_id?: string | null;
  transcript?: string;
  language_code?: string;
  error?: { message?: string; code?: string };
};

function sarvamMode(mode: SttMode): 'transcribe' | 'translit' {
  return mode === 'romanized' ? 'translit' : 'transcribe';
}

function sttLanguage(mode: SttMode, lang: SpeechLang): 'gu-IN' | 'en-IN' {
  if (mode === 'english') return 'en-IN';
  return languageCode(lang);
}

function fileNameForMime(mimeType: string): string {
  if (mimeType.includes('webm')) return 'recording.webm';
  if (mimeType.includes('wav')) return 'recording.wav';
  if (mimeType.includes('3gpp') || mimeType.includes('3gp')) return 'recording.3gp';
  return 'recording.m4a';
}

function cleanTranscript(raw: string): string {
  return raw
    .trim()
    .replace(/^["'`]+|["'`]+$/g, '')
    .replace(/^(transcript|transcription)\s*:\s*/i, '')
    .trim();
}

/** Transcribe recorded audio with Sarvam saaras STT. */
export async function transcribeAudio(opts: {
  uri: string;
  mimeType: string;
  mode?: SttMode;
  lang?: SpeechLang;
}): Promise<SttResult> {
  const apiKey = getSarvamApiKey();
  if (!apiKey) throw new SarvamConfigError();

  const model = getSttModel();
  const mode = opts.mode ?? 'gujarati';
  const lang = opts.lang ?? 'gu';

  const form = new FormData();
  form.append('file', {
    uri: opts.uri,
    type: opts.mimeType,
    name: fileNameForMime(opts.mimeType),
  } as unknown as Blob);
  form.append('model', model);
  form.append('mode', sarvamMode(mode));
  form.append('language_code', sttLanguage(mode, lang));

  const res = await fetch(`${getSarvamApiBase()}/speech-to-text`, {
    method: 'POST',
    headers: {
      'api-subscription-key': apiKey,
    },
    body: form,
  });

  const json = (await res.json()) as SttResponse;
  if (!res.ok || json.error) {
    throw new Error(json.error?.message || `STT HTTP ${res.status}`);
  }

  return {
    text: cleanTranscript(json.transcript ?? ''),
    model,
  };
}
