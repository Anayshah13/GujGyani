/**
 * KnowledgeRetriever interface + StructuredKnowledgeRetriever baseline.
 * No embeddings / FAISS yet — deterministic structured + lexical filters.
 * HybridKnowledgeRetriever can wrap this later.
 */

import { getKnowledgeRepository, type KnowledgeRepository } from './repository';
import { getQuestionBank, type QuestionBankRepository } from './questionBank';
import {
  loadRagChunks,
  loadRetrievalIndex,
} from './loaders';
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

export class StructuredKnowledgeRetriever implements KnowledgeRetriever {
  private readonly knowledge: KnowledgeRepository;
  private readonly bank: QuestionBankRepository;
  private readonly index: Array<Record<string, unknown>>;
  private readonly chunksByEntity = new Map<string, RagChunk>();

  constructor(
    knowledge: KnowledgeRepository = getKnowledgeRepository(),
    bank: QuestionBankRepository = getQuestionBank()
  ) {
    this.knowledge = knowledge;
    this.bank = bank;
    this.index = loadRetrievalIndex().index ?? [];

    const rawChunks = loadRagChunks();
    const list = Array.isArray(rawChunks)
      ? rawChunks
      : ((rawChunks as { chunks?: Array<Record<string, unknown>> }).chunks ?? []);

    for (const c of list) {
      const entityId = String(c.entity_id ?? c.source_entity_id ?? '');
      const id = String(c.chunk_id ?? c.id ?? entityId);
      const text = String(
        c.text ?? c.content ?? c.retrieval_summary_long ?? c.retrieval_summary_short ?? ''
      );
      if (!entityId && !id) continue;
      const chunk: RagChunk = {
        id,
        entityId: entityId || undefined,
        entityType: typeof c.entity_type === 'string' ? c.entity_type : undefined,
        text,
        metadata: c,
      };
      if (entityId) this.chunksByEntity.set(entityId, chunk);
    }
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

    // Prefer retrieval_index when keyword present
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
    // Enrich with question-bank source refs when QST ids passed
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
    // Embeddings / FAISS not installed yet — delegate to structured baseline.
    return this.structured.retrieve(query);
  }

  getChunkByEntityId(entityId: string): RagChunk | undefined {
    return this.structured.getChunkByEntityId(entityId);
  }

  explainGrounding(entityIds: string[]) {
    return this.structured.explainGrounding(entityIds);
  }
}

let retrieverSingleton: StructuredKnowledgeRetriever | null = null;

export function getKnowledgeRetriever(): StructuredKnowledgeRetriever {
  if (!retrieverSingleton) retrieverSingleton = new StructuredKnowledgeRetriever();
  return retrieverSingleton;
}
