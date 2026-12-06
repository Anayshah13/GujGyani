import {
  generateSpeech,
  getSarvamApiKey,
  hasBundledDemoTts,
  BUNDLED_DEMO_TTS_COUNT,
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

/** Bundled Sarvam WAVs for demo units — works fully offline. */
export class LocalTtsProvider implements TextToSpeechProvider {
  readonly id = 'bundled-demo-tts';
  readonly mode = 'offline' as const;

  isAvailable(): boolean {
    return BUNDLED_DEMO_TTS_COUNT > 0;
  }

  async speak(text: string, lang: SpeechLang = 'gu'): Promise<TtsResult> {
    if (!hasBundledDemoTts(text, { lang })) {
      throw new Error('Phrase not in bundled demo TTS cache.');
    }
    return generateSpeech(text, { lang });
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
const bundledTts = new LocalTtsProvider();

let ttsProvider: TextToSpeechProvider = defaultTts;
let sttProvider: SpeechToTextProvider = defaultStt;

/** Prefer bundled offline clip when available, else configured provider / Sarvam. */
export function getTtsProvider(): TextToSpeechProvider {
  if (ttsProvider !== defaultTts) return ttsProvider;
  return {
    id: 'auto-tts',
    mode: getSarvamApiKey() ? 'online' : 'offline',
    isAvailable() {
      return bundledTts.isAvailable() || defaultTts.isAvailable();
    },
    async speak(text: string, lang?: SpeechLang) {
      if (hasBundledDemoTts(text, { lang })) {
        return bundledTts.speak(text, lang);
      }
      return defaultTts.speak(text, lang);
    },
  };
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
