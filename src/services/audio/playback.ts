import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { File, Paths } from 'expo-file-system';

let activePlayer: AudioPlayer | null = null;
let audioModeReady: Promise<void> | null = null;

async function ensurePlaybackMode() {
  if (!audioModeReady) {
    audioModeReady = setAudioModeAsync({
      playsInSilentMode: true,
      allowsRecording: false,
    }).catch((err) => {
      audioModeReady = null;
      throw err;
    });
  }
  await audioModeReady;
}

export async function stopPlayback() {
  if (!activePlayer) return;
  try {
    activePlayer.pause();
    activePlayer.remove();
  } catch {
    // ignore teardown races
  }
  activePlayer = null;
}

async function playWithPlayer(player: AudioPlayer): Promise<void> {
  activePlayer = player;

  await new Promise<void>((resolve, reject) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      sub.remove();
      clearTimeout(timeout);
      if (activePlayer === player) {
        try {
          player.remove();
        } catch {
          // ignore
        }
        activePlayer = null;
      }
      resolve();
    };

    const sub = player.addListener('playbackStatusUpdate', (status) => {
      if (!status.isLoaded) return;
      if (status.didJustFinish) finish();
    });

    const timeout = setTimeout(finish, 30_000);

    try {
      player.play();
    } catch (e) {
      settled = true;
      sub.remove();
      clearTimeout(timeout);
      reject(e);
    }
  });
}

/** Play a Metro-bundled audio asset (offline TTS / SFX-style). */
export async function playAudioAsset(moduleId: number): Promise<void> {
  await ensurePlaybackMode();
  await stopPlayback();
  const player = createAudioPlayer(moduleId);
  await playWithPlayer(player);
}

/** Write WAV bytes to cache and play them with expo-audio. */
export async function playWavBytes(wavBytes: Uint8Array): Promise<void> {
  await ensurePlaybackMode();
  await stopPlayback();

  const file = new File(Paths.cache, `gujgyani-tts-${Date.now()}.wav`);
  file.create({ overwrite: true, intermediates: true });
  file.write(wavBytes);

  const player = createAudioPlayer({ uri: file.uri });

  await new Promise<void>((resolve, reject) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      sub.remove();
      clearTimeout(timeout);
      if (activePlayer === player) {
        try {
          player.remove();
        } catch {
          // ignore
        }
        activePlayer = null;
      }
      try {
        file.delete();
      } catch {
        // ignore cache cleanup
      }
      resolve();
    };

    activePlayer = player;

    const sub = player.addListener('playbackStatusUpdate', (status) => {
      if (!status.isLoaded) return;
      if (status.didJustFinish) finish();
    });

    const timeout = setTimeout(finish, 30_000);

    try {
      player.play();
    } catch (e) {
      settled = true;
      sub.remove();
      clearTimeout(timeout);
      reject(e);
    }
  });
}
