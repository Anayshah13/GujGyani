import { useCallback, useEffect, useRef, useState } from 'react';

import { playWavBytes, stopPlayback } from '@/services/audio/playback';
import {
  SarvamConfigError,
  generateSpeech,
  getSarvamApiKey,
  type SpeechLang,
} from '@/services/sarvam';

export type TtsStatus = 'idle' | 'loading' | 'playing' | 'error';

export function useTts() {
  const [status, setStatus] = useState<TtsStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);
  const seq = useRef(0);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      void stopPlayback();
    };
  }, []);

  const speak = useCallback(async (text: string, lang: SpeechLang = 'gu') => {
    const requestId = ++seq.current;
    setError(null);

    if (!getSarvamApiKey()) {
      setStatus('error');
      setError(new SarvamConfigError().message);
      return;
    }

    setStatus('loading');
    try {
      const audio = await generateSpeech(text, { lang });
      if (!mounted.current || requestId !== seq.current) return;
      setStatus('playing');
      await playWavBytes(audio.wavBytes);
      if (!mounted.current || requestId !== seq.current) return;
      setStatus('idle');
    } catch (e) {
      if (!mounted.current || requestId !== seq.current) return;
      setStatus('error');
      setError(e instanceof Error ? e.message : 'Could not play speech');
    }
  }, []);

  const stop = useCallback(async () => {
    seq.current += 1;
    await stopPlayback();
    if (mounted.current) {
      setStatus('idle');
    }
  }, []);

  return {
    speak,
    stop,
    status,
    error,
    isBusy: status === 'loading' || status === 'playing',
    isConfigured: Boolean(getSarvamApiKey()),
  };
}
