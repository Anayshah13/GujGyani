import { useCallback, useEffect, useRef, useState } from 'react';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { File } from 'expo-file-system';

import {
  GeminiConfigError,
  getGeminiApiKey,
  transcribeAudio,
  type SpeechLang,
  type SttMode,
} from '@/services/gemini';

export type SttStatus = 'idle' | 'recording' | 'transcribing' | 'error';

function mimeForUri(uri: string): string {
  const lower = uri.toLowerCase();
  if (lower.endsWith('.webm')) return 'audio/webm';
  if (lower.endsWith('.wav')) return 'audio/wav';
  if (lower.endsWith('.3gp')) return 'audio/3gpp';
  return 'audio/mp4';
}

export function useStt(opts?: { mode?: SttMode; lang?: SpeechLang }) {
  const mode = opts?.mode ?? 'gujarati';
  const lang = opts?.lang ?? 'gu';

  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);
  const [status, setStatus] = useState<SttStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<string | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (recorderState.isRecording && status === 'idle') {
      setStatus('recording');
    }
  }, [recorderState.isRecording, status]);

  const startRecording = useCallback(async () => {
    setError(null);
    setTranscript(null);

    if (!getGeminiApiKey()) {
      setStatus('error');
      setError(new GeminiConfigError().message);
      return false;
    }

    const permission = await requestRecordingPermissionsAsync();
    if (!permission.granted) {
      setStatus('error');
      setError('Microphone permission is required for speaking practice.');
      return false;
    }

    try {
      await setAudioModeAsync({
        playsInSilentMode: true,
        allowsRecording: true,
      });
      await recorder.prepareToRecordAsync();
      recorder.record();
      if (mounted.current) setStatus('recording');
      return true;
    } catch (e) {
      if (mounted.current) {
        setStatus('error');
        setError(e instanceof Error ? e.message : 'Could not start recording');
      }
      return false;
    }
  }, [recorder]);

  const stopRecording = useCallback(async (): Promise<string | null> => {
    try {
      await recorder.stop();
    } catch {
      // already stopped
    }

    const uri = recorder.uri;
    if (!uri) {
      if (mounted.current) {
        setStatus('error');
        setError('No recording captured. Hold a bit longer, then release.');
      }
      return null;
    }

    if (mounted.current) setStatus('transcribing');

    try {
      const file = new File(uri);
      const base64 = await file.base64();
      const result = await transcribeAudio({
        base64,
        mimeType: mimeForUri(uri),
        mode,
        lang,
      });

      try {
        file.delete();
      } catch {
        // ignore
      }

      await setAudioModeAsync({
        playsInSilentMode: true,
        allowsRecording: false,
      });

      if (!mounted.current) return result.text;
      setTranscript(result.text);
      setStatus('idle');
      if (!result.text) {
        setError('Could not hear speech clearly. Try again.');
        setStatus('error');
        return null;
      }
      return result.text;
    } catch (e) {
      if (mounted.current) {
        setStatus('error');
        setError(e instanceof Error ? e.message : 'Transcription failed');
      }
      return null;
    }
  }, [lang, mode, recorder]);

  const cancelRecording = useCallback(async () => {
    try {
      if (recorderState.isRecording) {
        await recorder.stop();
      }
    } catch {
      // ignore
    }
    if (mounted.current) {
      setStatus('idle');
      setError(null);
    }
    await setAudioModeAsync({
      playsInSilentMode: true,
      allowsRecording: false,
    }).catch(() => undefined);
  }, [recorder, recorderState.isRecording]);

  return {
    startRecording,
    stopRecording,
    cancelRecording,
    status,
    error,
    transcript,
    isRecording: status === 'recording' || recorderState.isRecording,
    isTranscribing: status === 'transcribing',
    isBusy: status === 'recording' || status === 'transcribing',
    isConfigured: Boolean(getGeminiApiKey()),
  };
}
