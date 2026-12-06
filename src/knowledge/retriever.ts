/**
 * KnowledgeRetriever interface + StructuredKnowledgeRetriever baseline.
 * No embeddings / FAISS yet — deterministic structured + lexical filters.
 * HybridKnowledgeRetriever can wrap this later.
 *
 * Retrieval index + RAG chunks come from GujGyaniOffline.sqlite.
 */

import { getKnowledgeRepository, type KnowledgeRepository } from './repository';
import { getQuestionBank, type QuestionBankRepository } from './questionBank';
import {
  loadRagChunkRows,
  loadRetrievalIndexRows,
  openOfflineDatabase,
} from './offlineDb';
import type { EntityType, KnowledgeEntity } from './types';

export type RetrievalQuery = {
  entityId?: string;
  entityType?: EntityType;
  gujaratiExact?: string;
  englishExact?: string;
  alias?: string;
  keyword?: string;
  topic?: string;
  skillOrConcept?: string;
  grammarId?: string;
  difficultyMax?: number;
  cefr?: string;
  limit?: number;
};

export type RetrievalHit = {
  entity: KnowledgeEntity;
  score: number;
  matchReasons: string[];
};

export type RagChunk = {
  id: string;
  entityId?: string;
  entityType?: string;
  text: string;
  metadata?: Record<string, unknown>;
};

export interface KnowledgeRetriever {
  retrieve(query: RetrievalQuery): RetrievalHit[];
  getChunkByEntityId(entityId: string): RagChunk | undefined;
  explainGrounding(entityIds: string[]): {
    entities: KnowledgeEntity[];
    chunks: RagChunk[];
    sourceReferences: string[];
  };
}

function norm(s: string): string {
  return s.trim().toLowerCase();
}

function parseJsonObject(raw: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

export class StructuredKnowledgeRetriever implements KnowledgeRetriever {
  private readonly knowledge: KnowledgeRepository;
  private readonly bank: QuestionBankRepository;
  private readonly index: Array<Record<string, unknown>>;
  private readonly chunksByEntity = new Map<string, RagChunk>();

  private constructor(
    knowledge: KnowledgeRepository,
    bank: QuestionBankRepository,
    index: Array<Record<string, unknown>>,
    chunks: RagChunk[]
  ) {
    this.knowledge = knowledge;
    this.bank = bank;
    this.index = index;
    for (const chunk of chunks) {
      if (chunk.entityId) this.chunksByEntity.set(chunk.entityId, chunk);
    }
  }

  static async createFromSqlite(
    knowledge: KnowledgeRepository = getKnowledgeRepository(),
    bank: QuestionBankRepository = getQuestionBank()
  ): Promise<StructuredKnowledgeRetriever> {
    const db = await openOfflineDatabase();
    const [indexRows, chunkRows] = await Promise.all([
      loadRetrievalIndexRows(db),
      loadRagChunkRows(db),
    ]);

    const index = indexRows.map((row) => {
      const data = parseJsonObject(row.data_json);
      return {
        ...data,
        entity_id: row.entity_id,
        entity_type: row.entity_type ?? data.entity_type,
        lesson_id: row.lesson_id ?? data.lesson_id,
        title: row.title ?? data.title,
        search_text: row.search_text ?? data.search_text,
      };
    });

    const chunks: RagChunk[] = chunkRows.map((row) => {
      const metadata = parseJsonObject(row.metadata_json);
      const entityId = row.entity_id || String(metadata.entity_id ?? metadata.source_entity_id ?? '');
      return {
        id: row.chunk_id || String(metadata.chunk_id ?? metadata.id ?? entityId),
        entityId: entityId || undefined,
        entityType:
          row.entity_type ||
          (typeof metadata.entity_type === 'string' ? metadata.entity_type : undefined) ||
          (typeof metadata.chunk_type === 'string' ? metadata.chunk_type : undefined),
        text:
          row.text ||
          String(
            metadata.text ??
              metadata.content ??
              metadata.retrieval_summary_long ??
              metadata.retrieval_summary_short ??
              ''
          ),
        metadata,
      };
    });

    return new StructuredKnowledgeRetriever(knowledge, bank, index, chunks);
  }

  retrieve(query: RetrievalQuery): RetrievalHit[] {
    const limit = query.limit ?? 12;
    const hits: RetrievalHit[] = [];

    if (query.entityId) {
      const entity = this.knowledge.getEntityById(query.entityId);
      if (entity) {
        hits.push({ entity, score: 1, matchReasons: ['entityId'] });
        return hits;
      }
    }

    const candidates: KnowledgeEntity[] = [];
    if (query.entityType === 'vocabulary' || !query.entityType) {
      candidates.push(...this.knowledge.getAllVocabulary());
    }
    if (query.entityType === 'phrase' || !query.entityType) {
      candidates.push(...this.knowledge.getAllPhrases());
    }
    if (query.entityType === 'grammar' || !query.entityType) {
      candidates.push(...this.knowledge.getAllGrammar());
    }
    if (query.entityType === 'example' || !query.entityType) {
      candidates.push(...this.knowledge.getAllExamples());
    }
    if (query.entityType === 'skill' || !query.entityType) {
      candidates.push(...this.knowledge.getAllSkills());
    }

    if (query.keyword || query.alias || query.topic || query.skillOrConcept) {
      const q = norm(
        query.keyword ?? query.alias ?? query.topic ?? query.skillOrConcept ?? ''
      );
      for (const row of this.index) {
        const entityId = String(row.entity_id ?? '');
        const entity = this.knowledge.getEntityById(entityId);
        if (!entity) continue;
        if (query.entityType && entity.entityType !== query.entityType) continue;

        const searchText = norm(String(row.search_text ?? ''));
        const keywords = Array.isArray(row.keywords)
          ? row.keywords.map((k) => norm(String(k)))
          : [];
        const reasons: string[] = [];
        let score = 0;
        if (searchText.includes(q)) {
          score += 0.6;
          reasons.push('index.search_text');
        }
        if (keywords.some((k) => k === q || k.includes(q))) {
          score += 0.5;
          reasons.push('index.keyword');
        }
        if (score > 0) hits.push({ entity, score, matchReasons: reasons });
      }
    }

    for (const entity of candidates) {
      const reasons: string[] = [];
      let score = 0;

      if (query.gujaratiExact && entity.gujarati === query.gujaratiExact) {
        score += 1;
        reasons.push('gujaratiExact');
      }
      if (query.englishExact && norm(entity.english ?? '') === norm(query.englishExact)) {
        score += 1;
        reasons.push('englishExact');
      }
      if (query.alias) {
        const a = norm(query.alias);
        if ((entity.aliases ?? []).some((x) => norm(x) === a || norm(x).includes(a))) {
          score += 0.8;
          reasons.push('alias');
        }
      }
      if (query.keyword) {
        const k = norm(query.keyword);
        const hay = norm(
          [
            entity.gujarati,
            entity.english,
            entity.retrievalSummaryShort,
            ...(entity.searchKeywords ?? []),
            ...(entity.aliases ?? []),
          ]
            .filter(Boolean)
            .join(' ')
        );
        if (hay.includes(k)) {
          score += 0.4;
          reasons.push('keyword');
        }
      }
      if (query.topic) {
        const t = norm(query.topic);
        if ((entity.searchKeywords ?? []).some((x) => norm(x).includes(t))) {
          score += 0.35;
          reasons.push('topic');
        }
      }
      if (query.skillOrConcept) {
        const s = query.skillOrConcept;
        if (
          entity.id === s ||
          entity.skillIds?.includes(s) ||
          entity.grammarIds?.includes(s) ||
          entity.teaches?.includes(s)
        ) {
          score += 0.7;
          reasons.push('skillOrConcept');
        }
      }
      if (query.grammarId) {
        if (
          entity.id === query.grammarId ||
          entity.grammarIds?.includes(query.grammarId) ||
          entity.teaches?.includes(query.grammarId)
        ) {
          score += 0.75;
          reasons.push('grammarId');
        }
      }
      if (query.difficultyMax != null && (entity.difficulty ?? 99) > query.difficultyMax) {
        continue;
      }
      if (query.cefr && entity.cefr && entity.cefr !== query.cefr) {
        continue;
      }

      const hasScoringCriteria = Boolean(
        query.entityId ||
          query.gujaratiExact ||
          query.englishExact ||
          query.alias ||
          query.keyword ||
          query.topic ||
          query.skillOrConcept ||
          query.grammarId
      );
      if (!hasScoringCriteria && score === 0) {
        score = 0.1;
        reasons.push('filterMatch');
      }

      if (score > 0) {
        const existing = hits.find((h) => h.entity.id === entity.id);
        if (existing) {
          existing.score = Math.max(existing.score, score);
          existing.matchReasons = [...new Set([...existing.matchReasons, ...reasons])];
        } else {
          hits.push({ entity, score, matchReasons: reasons });
        }
      }
    }

    hits.sort((a, b) => b.score - a.score);
    return hits.slice(0, limit);
  }

  getChunkByEntityId(entityId: string): RagChunk | undefined {
    return this.chunksByEntity.get(entityId);
  }

  getStats(): {
    totalChunks: number;
    totalIndexRows: number;
    difficultyDistribution: Record<string, number>;
  } {
    const difficultyDistribution: Record<string, number> = {};
    for (const row of this.index) {
      const diff = row.difficulty;
      const key = diff != null ? String(diff) : 'none';
      difficultyDistribution[key] = (difficultyDistribution[key] ?? 0) + 1;
    }
    return {
      totalChunks: this.chunksByEntity.size,
      totalIndexRows: this.index.length,
      difficultyDistribution,
    };
  }

  explainGrounding(entityIds: string[]) {
    const entities = entityIds
      .map((id) => this.knowledge.getEntityById(id))
      .filter((e): e is KnowledgeEntity => Boolean(e));
    const chunks = entityIds
      .map((id) => this.chunksByEntity.get(id))
      .filter((c): c is RagChunk => Boolean(c));
    const sourceReferences: string[] = [];
    for (const e of entities) {
      if (e.provenance.sourceReference) sourceReferences.push(e.provenance.sourceReference);
    }
    for (const id of entityIds) {
      if (id.startsWith('QST-')) {
        const q = this.bank.getById(id);
        if (q) sourceReferences.push(...q.trace.sourceReferences);
      }
    }
    return {
      entities,
      chunks,
      sourceReferences: [...new Set(sourceReferences)],
    };
  }
}

/**
 * Future hybrid: structured filters + lexical + embeddings + rerank.
 * Stub only — do not claim vector RAG is live.
 */
export class HybridKnowledgeRetriever implements KnowledgeRetriever {
  constructor(private readonly structured: StructuredKnowledgeRetriever) {}

  retrieve(query: RetrievalQuery): RetrievalHit[] {
    return this.structured.retrieve(query);
  }

  getChunkByEntityId(entityId: string): RagChunk | undefined {
    return this.structured.getChunkByEntityId(entityId);
  }

  getStats() {
    return this.structured.getStats();
  }

  explainGrounding(entityIds: string[]) {
    return this.structured.explainGrounding(entityIds);
  }
}

let retrieverSingleton: StructuredKnowledgeRetriever | null = null;
let hydratePromise: Promise<StructuredKnowledgeRetriever> | null = null;

export async function hydrateKnowledgeRetriever(): Promise<StructuredKnowledgeRetriever> {
  if (retrieverSingleton) return retrieverSingleton;
  if (!hydratePromise) {
    hydratePromise = StructuredKnowledgeRetriever.createFromSqlite().then((retriever) => {
      retrieverSingleton = retriever;
      return retriever;
    });
  }
  return hydratePromise;
}

export function getKnowledgeRetriever(): StructuredKnowledgeRetriever {
  if (!retrieverSingleton) {
    throw new Error(
      'Knowledge retriever not hydrated. Await hydrateKnowledgeRetriever() at app startup.'
    );
  }
  return retrieverSingleton;
}
