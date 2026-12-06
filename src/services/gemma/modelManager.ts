/**
 * Offline Gemma 4 E2B Instruct model manager using llama.rn + expo-file-system.
 *
 * Verified model:
 * - Repo: unsloth/gemma-4-E2B-it-GGUF
 * - File: gemma-4-E2B-it-Q4_K_M.gguf (~3.43 GB, 4-bit Q4_K_M)
 * - Runtime: llama.rn 0.13.0-rc.13 (llama.cpp with gemma4 support)
 */

import * as FileSystem from 'expo-file-system/legacy';
import { initLlama, type LlamaContext } from 'llama.rn';
import type { GemmaModelStatus, GemmaStatusSnapshot } from './types';

export const GEMMA_MODEL_ID = 'ggml-org/gemma-3-1b-it-GGUF';
export const GEMMA_MODEL_FILENAME = 'gemma-3-1b-it-Q4_K_M.gguf';
export const GEMMA_MODEL_URL =
  'https://huggingface.co/ggml-org/gemma-3-1b-it-GGUF/resolve/main/gemma-3-1b-it-Q4_K_M.gguf';
export const GEMMA_APPROX_SIZE_BYTES = 806_000_000;

const MODEL_DIR = `${FileSystem.documentDirectory ?? ''}models/`;
const MODEL_PATH = `${MODEL_DIR}${GEMMA_MODEL_FILENAME}`;

let status: GemmaModelStatus = 'not_downloaded';
let downloadProgress = 0;
let lastError: string | null = null;
let modelSizeBytes: number | null = null;
let context: LlamaContext | null = null;
let activeDownload: FileSystem.DownloadResumable | null = null;

const listeners = new Set<(snap: GemmaStatusSnapshot) => void>();

function emit() {
  const snap = getGemmaStatus();
  listeners.forEach((fn) => fn(snap));
}

export function getGemmaStatus(): GemmaStatusSnapshot {
  return {
    status,
    downloadProgress,
    error: lastError,
    modelPath: MODEL_PATH,
    modelSizeBytes,
  };
}

export function subscribeGemmaStatus(
  listener: (snap: GemmaStatusSnapshot) => void
): () => void {
  listeners.add(listener);
  listener(getGemmaStatus());
  return () => listeners.delete(listener);
}

export async function checkGemmaModelExists(): Promise<boolean> {
  try {
    const info = await FileSystem.getInfoAsync(MODEL_PATH);
    if (info.exists && (info.size ?? 0) > 100_000_000) {
      modelSizeBytes = info.size ?? null;
      if (status === 'not_downloaded') {
        status = 'ready';
        emit();
      }
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function downloadGemmaModel(
  onProgress?: (progress: number) => void
): Promise<string> {
  if (await checkGemmaModelExists()) {
    onProgress?.(1);
    return MODEL_PATH;
  }
  if (status === 'downloading' && activeDownload) {
    throw new Error('Gemma model download already in progress');
  }

  try {
    status = 'downloading';
    downloadProgress = 0;
    lastError = null;
    emit();

    await FileSystem.makeDirectoryAsync(MODEL_DIR, { intermediates: true });

    activeDownload = FileSystem.createDownloadResumable(
      GEMMA_MODEL_URL,
      MODEL_PATH,
      {},
      (prog) => {
        const total = prog.totalBytesExpectedToWrite || GEMMA_APPROX_SIZE_BYTES;
        const ratio = Math.min(1, Math.max(0, prog.totalBytesWritten / total));
        downloadProgress = ratio;
        onProgress?.(ratio);
        emit();
      }
    );

    const result = await activeDownload.downloadAsync();
    activeDownload = null;

    if (!result?.uri) {
      throw new Error('Download completed without a file URI');
    }

    const info = await FileSystem.getInfoAsync(result.uri);
    modelSizeBytes = info.exists ? (info.size ?? null) : null;
    downloadProgress = 1;
    status = 'ready';
    emit();
    return result.uri;
  } catch (err) {
    activeDownload = null;
    status = 'error';
    lastError = err instanceof Error ? err.message : String(err);
    emit();
    throw err;
  }
}

export async function loadGemmaModel(): Promise<LlamaContext> {
  if (context) return context;

  const exists = await checkGemmaModelExists();
  if (!exists) {
    status = 'not_downloaded';
    emit();
    throw new Error('Gemma model is not downloaded yet');
  }

  try {
    status = 'loading';
    lastError = null;
    emit();

    // Optimized for mid-range Android phones
    console.log(`[GEMMA] initLlama starting (model=${MODEL_PATH}, size=${modelSizeBytes ?? 'unknown'})`);
    const initStart = Date.now();
    context = await initLlama({
      model: MODEL_PATH,
      n_ctx: 1024,
      n_threads: 4,
      n_gpu_layers: 0,
      use_mlock: false,
    });
    console.log(`[GEMMA] initLlama finished in ${Date.now() - initStart}ms`);

    status = 'loaded';
    emit();
    return context;
  } catch (err) {
    context = null;
    status = 'error';
    lastError = err instanceof Error ? err.message : String(err);
    emit();
    throw err;
  }
}

export function getLoadedGemmaContext(): LlamaContext | null {
  return context;
}

export async function unloadGemmaModel(): Promise<void> {
  if (!context) return;
  try {
    await context.release();
  } finally {
    context = null;
    status = (await checkGemmaModelExists()) ? 'ready' : 'not_downloaded';
    emit();
  }
}
