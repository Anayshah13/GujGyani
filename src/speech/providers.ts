/**
 * Provider-based speech abstraction.
 * Lessons say "speak this phrase"; providers decide HOW.
 * Sarvam TTS/STT are the online default.
 */

import {
  generateSpeech,
  getSarvamApiKey,
  transcribeAudio,
  type SpeechLang,
  type SttMode,
  type SttResult,
  type TtsResult,
} from '@/services/sarvam';

export interface TextToSpeechProvider {
  readonly id: string;
  readonly mode: 'online' | 'offline';
  isAvailable(): boolean;
  speak(text: string, lang?: SpeechLang): Promise<TtsResult>;
}

export interface SpeechToTextProvider {
  readonly id: string;
  readonly mode: 'online' | 'offline';
  isAvailable(): boolean;
  transcribe(opts: {
    uri: string;
    mimeType: string;
    mode?: SttMode;
    lang?: SpeechLang;
  }): Promise<SttResult>;
}

export class SarvamTtsProvider implements TextToSpeechProvider {
  readonly id = 'sarvam-tts';
  readonly mode = 'online' as const;

  isAvailable(): boolean {
    return Boolean(getSarvamApiKey());
  }

  speak(text: string, lang: SpeechLang = 'gu'): Promise<TtsResult> {
    return generateSpeech(text, { lang });
  }
}

export class SarvamSttProvider implements SpeechToTextProvider {
  readonly id = 'sarvam-stt';
  readonly mode = 'online' as const;

  isAvailable(): boolean {
    return Boolean(getSarvamApiKey());
  }

  transcribe(opts: {
    uri: string;
    mimeType: string;
    mode?: SttMode;
    lang?: SpeechLang;
  }): Promise<SttResult> {
    return transcribeAudio(opts);
  }
}

/** Placeholder for future on-device TTS — not implemented. */
export class LocalTtsProvider implements TextToSpeechProvider {
  readonly id = 'local-tts';
  readonly mode = 'offline' as const;
  isAvailable(): boolean {
    return false;
  }
  async speak(): Promise<TtsResult> {
    throw new Error('Local TTS is not available yet.');
  }
}

/** Placeholder for future on-device STT — not implemented. */
export class LocalSttProvider implements SpeechToTextProvider {
  readonly id = 'local-stt';
  readonly mode = 'offline' as const;
  isAvailable(): boolean {
    return false;
  }
  async transcribe(): Promise<SttResult> {
    throw new Error('Local STT is not available yet.');
  }
}

const defaultTts: TextToSpeechProvider = new SarvamTtsProvider();
const defaultStt: SpeechToTextProvider = new SarvamSttProvider();

let ttsProvider: TextToSpeechProvider = defaultTts;
let sttProvider: SpeechToTextProvider = defaultStt;

export function getTtsProvider(): TextToSpeechProvider {
  return ttsProvider;
}

export function getSttProvider(): SpeechToTextProvider {
  return sttProvider;
}

export function setTtsProvider(provider: TextToSpeechProvider) {
  ttsProvider = provider;
}

export function setSttProvider(provider: SpeechToTextProvider) {
  sttProvider = provider;
}
