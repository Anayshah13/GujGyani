/**
 * Bundled offline curriculum / assessment DB (GujGyaniOffline.sqlite).
 * Runtime source of truth for question_bank artifacts.
 */

import {
  importDatabaseFromAssetAsync,
  openDatabaseAsync,
  type SQLiteDatabase,
} from 'expo-sqlite';

export const OFFLINE_DB_NAME = 'GujGyaniOffline.sqlite';

// Metro asset — requires metro.config.js assetExts to include "sqlite".
const OFFLINE_DB_ASSET = require('../../question_bank/GujGyaniOffline.sqlite');

let dbPromise: Promise<SQLiteDatabase> | null = null;
let dbInstance: SQLiteDatabase | null = null;

export type QuestionRow = {
  id: string;
  lesson_id: string | null;
  level: number | null;
  type: string | null;
  data_json: string;
};

export type TraceRow = {
  question_id: string;
  lesson_id: string | null;
  difficulty: number | null;
  data_json: string;
};

export type ConfigRow = {
  key: string;
  data_json: string;
};

export type RagChunkRow = {
  chunk_id: string;
  entity_id: string | null;
  entity_type: string | null;
  text: string | null;
  metadata_json: string;
};

export type RetrievalIndexRow = {
  entity_id: string;
  entity_type: string | null;
  lesson_id: string | null;
  title: string | null;
  search_text: string | null;
  data_json: string;
};

export async function openOfflineDatabase(): Promise<SQLiteDatabase> {
  if (dbInstance) return dbInstance;
  if (!dbPromise) {
    dbPromise = (async () => {
      // Content DB — always refresh from the bundled asset so bank updates ship.
      await importDatabaseFromAssetAsync(OFFLINE_DB_NAME, {
        assetId: OFFLINE_DB_ASSET,
        forceOverwrite: true,
      });
      const db = await openDatabaseAsync(OFFLINE_DB_NAME);
      dbInstance = db;
      return db;
    })();
  }
  return dbPromise;
}

export function getOfflineDatabase(): SQLiteDatabase {
  if (!dbInstance) {
    throw new Error('Offline database not opened. Call openOfflineDatabase() during app hydrate.');
  }
  return dbInstance;
}

export async function loadQuestionRows(db?: SQLiteDatabase): Promise<QuestionRow[]> {
  const database = db ?? (await openOfflineDatabase());
  return database.getAllAsync<QuestionRow>(
    'SELECT id, lesson_id, level, type, data_json FROM questions'
  );
}

export async function loadTraceRows(db?: SQLiteDatabase): Promise<TraceRow[]> {
  const database = db ?? (await openOfflineDatabase());
  return database.getAllAsync<TraceRow>(
    'SELECT question_id, lesson_id, difficulty, data_json FROM question_traceability'
  );
}

export async function loadAppConfig<T = Record<string, unknown>>(
  key: string,
  db?: SQLiteDatabase
): Promise<T | null> {
  const database = db ?? (await openOfflineDatabase());
  const row = await database.getFirstAsync<ConfigRow>(
    'SELECT key, data_json FROM app_config WHERE key = ?',
    [key]
  );
  if (!row?.data_json) return null;
  return JSON.parse(row.data_json) as T;
}

export async function loadRagChunkRows(db?: SQLiteDatabase): Promise<RagChunkRow[]> {
  const database = db ?? (await openOfflineDatabase());
  return database.getAllAsync<RagChunkRow>(
    'SELECT chunk_id, entity_id, entity_type, text, metadata_json FROM rag_chunks'
  );
}

export async function loadRetrievalIndexRows(db?: SQLiteDatabase): Promise<RetrievalIndexRow[]> {
  const database = db ?? (await openOfflineDatabase());
  return database.getAllAsync<RetrievalIndexRow>(
    'SELECT entity_id, entity_type, lesson_id, title, search_text, data_json FROM retrieval_index'
  );
}
