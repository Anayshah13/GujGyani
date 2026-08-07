import { Directory, File, Paths } from 'expo-file-system';

import type { SpeechLang } from './config';
import type { TtsResult, VoiceGender } from './tts';

type CacheMeta = {
  model: string;
  voice: string;
  gender: VoiceGender;
  mimeType: 'audio/wav';
};

type CacheKeyParts = {
  text: string;
  lang: SpeechLang;
  model: string;
  /** Prefer gender when set; otherwise 'auto' (voice chosen deterministically). */
  genderKey: VoiceGender | 'auto';
};

const memory = new Map<string, TtsResult>();
const inflight = new Map<string, Promise<TtsResult>>();

const CACHE_DIR_NAME = 'gujgyani-tts-cache';

function cacheDir(): Directory {
  return new Directory(Paths.cache, CACHE_DIR_NAME);
}

function ensureCacheDir() {
  const dir = cacheDir();
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }
  return dir;
}

/** Stable non-crypto hash for cache filenames / deterministic voice picks. */
export function hashKey(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function buildTtsCacheKey(parts: CacheKeyParts): string {
  return `${parts.model}|${parts.lang}|${parts.genderKey}|${parts.text}`;
}

function pathsForKey(key: string) {
  const id = hashKey(key);
  const dir = ensureCacheDir();
  return {
    wav: new File(dir, `${id}.wav`),
    meta: new File(dir, `${id}.json`),
  };
}

function cloneResult(result: TtsResult): TtsResult {
  return {
    ...result,
    wavBytes: new Uint8Array(result.wavBytes),
  };
}

async function readDisk(key: string): Promise<TtsResult | null> {
  try {
    const { wav, meta } = pathsForKey(key);
    if (!wav.exists || !meta.exists) return null;
    const [wavBytes, metaText] = await Promise.all([wav.bytes(), meta.text()]);
    const parsed = JSON.parse(metaText) as CacheMeta;
    if (!parsed?.voice || !parsed?.gender || !parsed?.model) return null;
    if (!(wavBytes instanceof Uint8Array) || wavBytes.byteLength === 0) return null;
    return {
      wavBytes,
      mimeType: 'audio/wav',
      model: parsed.model,
      voice: parsed.voice,
      gender: parsed.gender,
    };
  } catch {
    return null;
  }
}

function writeDisk(key: string, result: TtsResult) {
  try {
    const { wav, meta } = pathsForKey(key);
    wav.create({ overwrite: true, intermediates: true });
    wav.write(result.wavBytes);
    const payload: CacheMeta = {
      model: result.model,
      voice: result.voice,
      gender: result.gender,
      mimeType: 'audio/wav',
    };
    meta.create({ overwrite: true, intermediates: true });
    meta.write(JSON.stringify(payload));
  } catch {
    // Disk cache is best-effort
  }
}

export async function getCachedTts(key: string): Promise<TtsResult | null> {
  const hit = memory.get(key);
  if (hit) return cloneResult(hit);

  const fromDisk = await readDisk(key);
  if (fromDisk) {
    memory.set(key, fromDisk);
    return cloneResult(fromDisk);
  }
  return null;
}

export function putCachedTts(key: string, result: TtsResult) {
  memory.set(key, result);
  writeDisk(key, result);
}

/**
 * Deduplicate concurrent fetches for the same key.
 * `loader` runs at most once per key until it settles; result is cached.
 */
export async function getOrLoadTts(
  key: string,
  loader: () => Promise<TtsResult>
): Promise<TtsResult> {
  const cached = await getCachedTts(key);
  if (cached) return cached;

  const pending = inflight.get(key);
  if (pending) return cloneResult(await pending);

  const promise = (async () => {
    try {
      const result = await loader();
      putCachedTts(key, result);
      return result;
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, promise);
  return cloneResult(await promise);
}

/** Clear in-memory TTS cache (disk files left for OS / next boot). */
export function clearTtsMemoryCache() {
  memory.clear();
}
