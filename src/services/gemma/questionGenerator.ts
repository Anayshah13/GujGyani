/**
 * Offline Gujarati MCQ generator powered by Gemma 4 E2B Instruct + RAG context.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { RagChunk, RetrievalHit } from '@/knowledge/retriever';
import type { TheoryQuestion } from '@/data/types';
import { getLoadedGemmaContext, loadGemmaModel } from './modelManager';
import type { GeneratedMcqQuestion } from './types';

const CACHE_STORAGE_KEY = 'gujgyani.gemmaQuestionCache.v1';
const MAX_CACHED_QUESTIONS = 100;

let memoryCache: Record<string, TheoryQuestion> | null = null;

async function loadCache(): Promise<Record<string, TheoryQuestion>> {
  if (memoryCache) return memoryCache;
  try {
    const raw = await AsyncStorage.getItem(CACHE_STORAGE_KEY);
    memoryCache = raw ? (JSON.parse(raw) as Record<string, TheoryQuestion>) : {};
  } catch {
    memoryCache = {};
  }
  return memoryCache;
}

async function saveToCache(key: string, question: TheoryQuestion): Promise<void> {
  const cache = await loadCache();
  cache[key] = question;
  const keys = Object.keys(cache);
  if (keys.length > MAX_CACHED_QUESTIONS) {
    delete cache[keys[0]];
  }
  memoryCache = cache;
  try {
    await AsyncStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage write errors
  }
}

export async function getCachedGeneratedQuestion(
  cacheKey: string
): Promise<TheoryQuestion | null> {
  const cache = await loadCache();
  return cache[cacheKey] ?? null;
}

function buildContextBlock(hits: RetrievalHit[], chunks: RagChunk[]): string {
  const lines: string[] = [];
  for (const hit of hits.slice(0, 4)) {
    const e = hit.entity;
    lines.push(
      `- [${e.entityType}] ${e.gujarati ?? ''} | ${e.transliteration ?? ''} | ${e.english ?? ''}`.trim()
    );
  }
  for (const chunk of chunks.slice(0, 3)) {
    if (chunk.text) {
      lines.push(`- Note: ${chunk.text.slice(0, 220)}`);
    }
  }
  return lines.join('\n');
}

export function validateGeneratedMcq(raw: unknown): GeneratedMcqQuestion | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const question = typeof obj.question === 'string' ? obj.question.trim() : '';
  const correctAnswer =
    typeof obj.correctAnswer === 'string' ? obj.correctAnswer.trim() : '';
  const explanation =
    typeof obj.explanation === 'string' ? obj.explanation.trim() : '';
  const topic = typeof obj.topic === 'string' ? obj.topic.trim() : '';
  const difficulty = obj.difficulty;

  if (!question || !correctAnswer || !explanation || !topic) return null;
  if (difficulty !== 'easy' && difficulty !== 'medium' && difficulty !== 'hard') {
    return null;
  }
  if (!Array.isArray(obj.options) || obj.options.length !== 4) return null;

  const options = obj.options.map((o) => (typeof o === 'string' ? o.trim() : ''));
  if (options.some((o) => !o)) return null;
  if (new Set(options).size !== 4) return null;
  if (!options.includes(correctAnswer)) return null;

  return {
    question,
    options: options as [string, string, string, string],
    correctAnswer,
    explanation,
    difficulty,
    topic,
  };
}

function extractJsonObject(text: string): unknown {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

export async function generateGujaratiQuestionFromContext(params: {
  hits: RetrievalHit[];
  chunks?: RagChunk[];
  level: number;
  topicHint?: string;
  cacheKey?: string;
}): Promise<TheoryQuestion | null> {
  console.log(`[GEMMA] generateGujaratiQuestionFromContext called (level=${params.level}, hits=${params.hits?.length ?? 0})`);
  const { hits, chunks = [], level, topicHint, cacheKey } = params;

  // Prevent generation without relevant retrieved context
  if (!hits || hits.length === 0) {
    return null;
  }

  if (cacheKey) {
    const cached = await getCachedGeneratedQuestion(cacheKey);
    if (cached) return cached;
  }

  const contextBlock = buildContextBlock(hits, chunks);
  if (!contextBlock) return null;

  const ctx = getLoadedGemmaContext() ?? (await loadGemmaModel());
  const difficultyLabel =
    level <= 10 ? 'easy' : level <= 25 ? 'medium' : 'hard';

  console.log(
    `[GEMMA] Generator params: level=${level}, difficulty=${difficultyLabel}, hits=${hits.length}, chunks=${chunks.length}`
  );

  const systemPrompt =
    'You are a Gujarati language tutor. Generate exactly ONE multiple-choice question strictly grounded in the provided Gujarati learning context. Respond with valid JSON only, no markdown.';

  const userPrompt = `Context:\n${contextBlock}\n\nTarget difficulty: ${difficultyLabel}${
    topicHint ? `\nTopic: ${topicHint}` : ''
  }\n\nReturn JSON with keys: question (string), options (array of 4 distinct strings), correctAnswer (must exactly match one of options), explanation (string), difficulty ("easy"|"medium"|"hard"), topic (string).`;

  const startMs = Date.now();
  console.log('[GEMMA] Sending prompt to Gemma...');
  const result = await ctx.completion({
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    n_predict: 256,
    temperature: 0.3,
    top_p: 0.9,
  });
  const elapsedMs = Date.now() - startMs;

  const parsed = extractJsonObject(result.text ?? '');
  const validated = validateGeneratedMcq(parsed);
  if (!validated) {
    console.log(`[GEMMA] Generation failed JSON validation after ${elapsedMs}ms`);
    return null;
  }

  console.log(
    `[GEMMA] Successfully generated MCQ in ${elapsedMs}ms (topic=${validated.topic}, difficulty=${validated.difficulty})`
  );

  const theoryQuestion: TheoryQuestion = {
    id: `GEMMA_L${level}_${Date.now()}`,
    level,
    type: 'theory',
    question: validated.question,
    gujaratiText: hits[0]?.entity.gujarati ?? '',
    options: validated.options,
    answer: validated.correctAnswer,
    explanation: validated.explanation,
  };

  if (cacheKey) {
    await saveToCache(cacheKey, theoryQuestion);
  }

  return theoryQuestion;
}
