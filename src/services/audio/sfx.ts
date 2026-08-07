/**
 * Short UI sound effects for quiz feedback.
 * Correct/incorrect/complete use shipped audio assets (alternating);
 * other cues synthesize WAV tones. All play on a player
 * separate from Sarvam TTS.
 */

import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { File, Paths } from 'expo-file-system';

export type SfxName = 'correct' | 'incorrect' | 'almost' | 'complete' | 'levelUp' | 'tap';

const SAMPLE_RATE = 22050;

const CORRECT_SOUNDS = [
  require('../../../assets/sounds/correct_ans.wav'),
  require('../../../assets/sounds/correct2.mpeg'),
] as const;

const INCORRECT_SOUNDS = [
  require('../../../assets/sounds/wrong2.wav'),
] as const;

const COMPLETE_SOUNDS = [
  require('../../../assets/sounds/completion1.wav'),
  require('../../../assets/sounds/completion2.mpeg'),
] as const;

type Tone = {
  freq: number;
  startMs: number;
  durationMs: number;
  gain?: number;
};

let sfxPlayer: AudioPlayer | null = null;
let modeReady: Promise<void> | null = null;
let correctSoundIndex = 0;
let incorrectSoundIndex = 0;
let completeSoundIndex = 0;
const wavCache = new Map<SfxName, Uint8Array>();

async function ensureSfxMode() {
  if (!modeReady) {
    modeReady = setAudioModeAsync({
      playsInSilentMode: true,
      allowsRecording: false,
    }).catch((err) => {
      modeReady = null;
      throw err;
    });
  }
  await modeReady;
}

function writeAscii(view: DataView, offset: number, text: string) {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

function encodeWav(samples: Float32Array): Uint8Array {
  const dataSize = samples.length * 2;
  const wav = new Uint8Array(44 + dataSize);
  const view = new DataView(wav.buffer);

  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]!));
    view.setInt16(offset, (clamped * 0x7fff) | 0, true);
    offset += 2;
  }
  return wav;
}

function renderTones(tones: Tone[], totalMs: number): Uint8Array {
  const totalSamples = Math.ceil((totalMs / 1000) * SAMPLE_RATE);
  const samples = new Float32Array(totalSamples);

  for (const tone of tones) {
    const gain = tone.gain ?? 0.28;
    const start = Math.floor((tone.startMs / 1000) * SAMPLE_RATE);
    const len = Math.floor((tone.durationMs / 1000) * SAMPLE_RATE);
    const attack = Math.min(Math.floor(0.012 * SAMPLE_RATE), Math.floor(len * 0.2));
    const release = Math.min(Math.floor(0.06 * SAMPLE_RATE), Math.floor(len * 0.45));

    for (let i = 0; i < len; i++) {
      const idx = start + i;
      if (idx < 0 || idx >= totalSamples) continue;

      let env = 1;
      if (i < attack) env = i / Math.max(1, attack);
      else if (i > len - release) env = (len - i) / Math.max(1, release);

      const t = i / SAMPLE_RATE;
      // Soft triangle-ish wave (less harsh than pure square)
      const phase = (tone.freq * t) % 1;
      const tri = phase < 0.5 ? phase * 4 - 1 : 3 - phase * 4;
      const sine = Math.sin(2 * Math.PI * tone.freq * t);
      samples[idx]! += (sine * 0.7 + tri * 0.3) * gain * env;
    }
  }

  return encodeWav(samples);
}

function buildSfx(name: Exclude<SfxName, 'correct' | 'incorrect' | 'complete'>): Uint8Array {
  switch (name) {
    case 'almost':
      // Gentle nudge — not a fail
      return renderTones(
        [
          { freq: 440, startMs: 0, durationMs: 120, gain: 0.2 },
          { freq: 554.37, startMs: 100, durationMs: 160, gain: 0.18 },
        ],
        300
      );
    case 'levelUp':
      return renderTones(
        [
          { freq: 523.25, startMs: 0, durationMs: 100, gain: 0.22 },
          { freq: 659.25, startMs: 70, durationMs: 100, gain: 0.24 },
          { freq: 783.99, startMs: 140, durationMs: 100, gain: 0.26 },
          { freq: 1046.5, startMs: 220, durationMs: 280, gain: 0.22 },
        ],
        560
      );
    case 'tap':
      return renderTones([{ freq: 880, startMs: 0, durationMs: 45, gain: 0.12 }], 60);
  }
}

function getWav(name: Exclude<SfxName, 'correct' | 'incorrect' | 'complete'>): Uint8Array {
  let wav = wavCache.get(name);
  if (!wav) {
    wav = buildSfx(name);
    wavCache.set(name, wav);
  }
  return wav;
}

async function stopSfx() {
  if (!sfxPlayer) return;
  try {
    sfxPlayer.pause();
    sfxPlayer.remove();
  } catch {
    // ignore teardown races
  }
  sfxPlayer = null;
}

function scheduleSfxCleanup(player: AudioPlayer, durationHintMs: number) {
  setTimeout(() => {
    if (sfxPlayer === player) {
      try {
        player.remove();
      } catch {
        // ignore
      }
      sfxPlayer = null;
    }
  }, durationHintMs + 200);
}

async function playAssetSource(source: number, volume = 0.85, durationHintMs = 1500) {
  await ensureSfxMode();
  await stopSfx();

  const player = createAudioPlayer(source);
  sfxPlayer = player;
  player.volume = volume;
  player.play();
  scheduleSfxCleanup(player, durationHintMs);
}

/** Play a named UI sound. Never interrupts Sarvam TTS playback. */
export async function playSfx(name: SfxName): Promise<void> {
  try {
    if (name === 'correct') {
      await playCorrect();
      return;
    }
    if (name === 'incorrect') {
      await playIncorrect();
      return;
    }
    if (name === 'complete') {
      await playComplete();
      return;
    }

    await ensureSfxMode();
    await stopSfx();

    const wav = getWav(name);
    const file = new File(Paths.cache, `gujgyani-sfx-${name}.wav`);
    file.create({ overwrite: true, intermediates: true });
    file.write(wav);

    const player = createAudioPlayer({ uri: file.uri });
    sfxPlayer = player;
    player.volume = name === 'tap' ? 0.55 : 0.85;
    player.play();

    const durationHint = name === 'levelUp' ? 700 : name === 'tap' ? 120 : 500;
    scheduleSfxCleanup(player, durationHint);
  } catch {
    // SFX is best-effort — never break the quiz flow
  }
}

/** Alternate between the two correct-answer asset clips. */
export async function playCorrect() {
  try {
    const source = CORRECT_SOUNDS[correctSoundIndex % CORRECT_SOUNDS.length]!;
    correctSoundIndex += 1;
    await playAssetSource(source);
  } catch {
    // SFX is best-effort — never break the quiz flow
  }
}

/** Play the incorrect-answer asset clip. */
export async function playIncorrect() {
  try {
    const source = INCORRECT_SOUNDS[incorrectSoundIndex % INCORRECT_SOUNDS.length]!;
    incorrectSoundIndex += 1;
    await playAssetSource(source);
  } catch {
    // SFX is best-effort — never break the quiz flow
  }
}

export function playAlmost() {
  return playSfx('almost');
}

/** Alternate between the two lesson-complete asset clips. */
export async function playComplete() {
  try {
    const source = COMPLETE_SOUNDS[completeSoundIndex % COMPLETE_SOUNDS.length]!;
    completeSoundIndex += 1;
    // completion1.wav is a longer celebration clip (~several seconds)
    await playAssetSource(source, 0.85, 7000);
  } catch {
    // SFX is best-effort — never break the quiz flow
  }
}

export function playLevelUp() {
  return playSfx('levelUp');
}

export function playTap() {
  return playSfx('tap');
}
