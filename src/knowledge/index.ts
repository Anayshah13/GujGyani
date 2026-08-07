/**
 * GujGyani Knowledge Layer
 *
 * Canonical curriculum entities: data/phase3 (pipeline 3c)
 * Assessment + traceability:     question_bank/ (pipeline phase 4)
 * Retrieval / adaptive artifacts: question_bank/ (pipeline phase 5)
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
  type BankQuestion,
  type QuestionTraceability,
} from './questionBank';
export {
  StructuredKnowledgeRetriever,
  HybridKnowledgeRetriever,
  getKnowledgeRetriever,
  type KnowledgeRetriever,
  type RetrievalQuery,
  type RetrievalHit,
  type RagChunk,
} from './retriever';
