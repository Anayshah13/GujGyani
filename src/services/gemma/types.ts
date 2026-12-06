/**
 * Types for offline Gemma 4 E2B Instruct model management & question generation.
 */

export type GemmaModelStatus =
  | 'not_downloaded'
  | 'downloading'
  | 'ready'
  | 'loading'
  | 'loaded'
  | 'error';

export type GemmaStatusSnapshot = {
  status: GemmaModelStatus;
  downloadProgress: number; // 0..1
  error: string | null;
  modelPath: string;
  modelSizeBytes: number | null;
};

export type GeneratedMcqQuestion = {
  question: string;
  options: [string, string, string, string];
  correctAnswer: string;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  topic: string;
};
