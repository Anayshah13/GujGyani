/** Decode base64 → bytes without Node Buffer (Hermes / RN). */
export function base64ToBytes(base64: string): Uint8Array {
  const binary = globalThis.atob(base64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function writeAscii(view: DataView, offset: number, text: string) {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

/**
 * Wrap Gemini TTS PCM (audio/L16) in a WAV container so expo-audio can play it.
 */
export function pcmBase64ToWavBytes(pcmBase64: string, mimeType: string): Uint8Array {
  if (mimeType.toLowerCase().includes('wav')) {
    return base64ToBytes(pcmBase64);
  }

  const pcm = base64ToBytes(pcmBase64);
  const sampleRate = Number(mimeType.match(/rate=(\d+)/i)?.[1] ?? 24000);
  const channels = Number(mimeType.match(/channels=(\d+)/i)?.[1] ?? 1);
  const bitsPerSample = 16;
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const dataSize = pcm.length;
  const wav = new Uint8Array(44 + dataSize);
  const view = new DataView(wav.buffer);

  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataSize, true);
  wav.set(pcm, 44);

  return wav;
}
