/**
 * GujGyani Knowledge Layer
 *
 * Canonical curriculum entities: data/phase3 (pipeline 3c)
 * Assessment + retrieval:        question_bank/GujGyaniOffline.sqlite
 *
 * data/phase1 (3a) and data/phase2 (3b) are historical enrichment stages — not loaded.
 */

export * from './types';
export * from './provenance';
export * from './concepts';
export {
  KnowledgeRepository,
  getKnowledgeRepository,
} from './repository';
export {
  QuestionBankRepository,
  getQuestionBank,
  hydrateQuestionBank,
  type BankQuestion,
  type QuestionTraceability,
  type AdaptiveRules,
} from './questionBank';
export {
  StructuredKnowledgeRetriever,
  HybridKnowledgeRetriever,
  getKnowledgeRetriever,
  hydrateKnowledgeRetriever,
  type KnowledgeRetriever,
  type RetrievalQuery,
  type RetrievalHit,
  type RagChunk,
} from './retriever';
export { openOfflineDatabase, getOfflineDatabase, OFFLINE_DB_NAME } from './offlineDb';