import type { ConceptDefinition, ConceptId } from './types';

/**
 * App-level concepts for mastery tracking.
 * Linked to canonical GRM/SKL/VOC IDs from data/phase3 + question_bank traceability.
 */
export const CONCEPTS: Record<ConceptId, ConceptDefinition> = {
  'vocabulary.greetings': {
    id: 'vocabulary.greetings',
    label: 'Greetings',
    competency: 'vocabulary',
    knowledgeIds: ['VOC-0001', 'PHR-0001', 'PHR-0002', 'PHR-0004', 'GRM-0003', 'SKL-CONVERSATION'],
  },
  'vocabulary.family': {
    id: 'vocabulary.family',
    label: 'Family vocabulary',
    competency: 'vocabulary',
    knowledgeIds: ['PHR-0005', 'PHR-0006', 'PHR-0007', 'VOC-0091'],
  },
  'grammar.pronouns': {
    id: 'grammar.pronouns',
    label: 'Personal pronouns',
    competency: 'grammar',
    knowledgeIds: ['GRM-0001', 'SKL-GRAMMAR-PRONOUN-USAGE'],
  },
  'grammar.copula_present': {
    id: 'grammar.copula_present',
    label: 'Present tense of હોવું',
    competency: 'grammar',
    knowledgeIds: ['GRM-0001', 'SKL-GRAMMAR-VERB-CONJUGATION'],
  },
  'grammar.gender_nouns': {
    id: 'grammar.gender_nouns',
    label: 'Noun gender & number',
    competency: 'grammar',
    knowledgeIds: ['GRM-0004', 'SKL-GRAMMAR-NOUN-GENDER'],
  },
  'grammar.gender_agreement': {
    id: 'grammar.gender_agreement',
    label: 'Gender agreement (adjectives / possessives)',
    competency: 'grammar',
    knowledgeIds: ['GRM-0005', 'SKL-GRAMMAR-ADJECTIVE-AGREEMENT', 'VOC-0072', 'EXS-0078'],
  },
  'grammar.possession': {
    id: 'grammar.possession',
    label: 'Possession',
    competency: 'grammar',
    knowledgeIds: ['VOC-0071', 'VOC-0072', 'VOC-0077', 'GRM-0024'],
  },
  'grammar.present_tense': {
    id: 'grammar.present_tense',
    label: 'Present tense',
    competency: 'grammar',
    knowledgeIds: ['GRM-0014', 'GRM-0001'],
  },
  'conversation.greetings': {
    id: 'conversation.greetings',
    label: 'Greeting exchanges',
    competency: 'conversation',
    knowledgeIds: ['GRM-0003', 'PHR-0001', 'PHR-0004', 'SKL-CONVERSATION', 'SKL-SPEAKING'],
  },
};

/** Map knowledge entity / skill IDs → concept IDs for adaptive practice. */
export function conceptsForKnowledgeIds(ids: string[]): ConceptId[] {
  const found = new Set<ConceptId>();
  for (const concept of Object.values(CONCEPTS)) {
    for (const kid of ids) {
      if (concept.knowledgeIds.includes(kid)) found.add(concept.id);
    }
  }
  return [...found];
}

export function getConcept(id: ConceptId): ConceptDefinition {
  return CONCEPTS[id];
}
