import type { Provenance, ProvenanceKind } from './types';

/**
 * Map dataset source fields to provenance categories.
 * Do not collapse source-attested vs derived vs LLM-generated.
 */
export function classifyProvenanceKind(
  source?: string | null,
  confidence?: string | null,
  needsReview?: boolean
): ProvenanceKind {
  const s = (source ?? '').toLowerCase();
  if (s === 'textbook' || s === 'source' || s === 'source-attested') {
    return 'source-attested';
  }
  if (s === 'derived' || s === 'derived-pedagogical' || s === 'composed') {
    return 'derived-pedagogical';
  }
  if (s === 'llm' || s === 'llm-generated' || s === 'generated') {
    return 'llm-generated';
  }
  if (confidence === 'high' && !needsReview && s.includes('textbook')) {
    return 'source-attested';
  }
  return s ? 'derived-pedagogical' : 'unknown';
}

export function buildProvenance(
  originalEntityId: string,
  raw: {
    source?: string | null;
    source_reference?: string | null;
    source_id?: string | null;
    confidence?: string | null;
    needs_review?: boolean;
    review_reason?: string | null;
  }
): Provenance {
  return {
    kind: classifyProvenanceKind(raw.source, raw.confidence, raw.needs_review),
    source: raw.source ?? null,
    sourceReference: raw.source_reference ?? null,
    sourceId: raw.source_id ?? null,
    confidence: raw.confidence ?? null,
    needsReview: Boolean(raw.needs_review),
    reviewReason: raw.review_reason ?? null,
    originalEntityId,
  };
}
