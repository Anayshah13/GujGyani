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
    knowledgeIds: ['PHR-0005', 'PHR-0006', 'PHR-0007', 'VOC-0091', 'VOC-0120', 'VOC-0081', 'GRM-0040'],
  },
  'vocabulary.numbers': {
    id: 'vocabulary.numbers',
    label: 'Numbers',
    competency: 'vocabulary',
    knowledgeIds: ['VOC-0029', 'VOC-0034', 'VOC-0080'],
  },
  'vocabulary.time': {
    id: 'vocabulary.time',
    label: 'Time words',
    competency: 'vocabulary',
    knowledgeIds: ['VOC-0043', 'VOC-0044', 'VOC-0045', 'VOC-0087', 'VOC-0109', 'PHR-0009'],
  },
  'vocabulary.places': {
    id: 'vocabulary.places',
    label: 'Places',
    competency: 'vocabulary',
    knowledgeIds: ['VOC-0025', 'VOC-0046', 'VOC-0079', 'VOC-0076', 'GRM-0016'],
  },
  'vocabulary.objects': {
    id: 'vocabulary.objects',
    label: 'Everyday objects',
    competency: 'vocabulary',
    knowledgeIds: ['VOC-0028', 'VOC-0031', 'VOC-0056', 'VOC-0075', 'PHR-0012'],
  },
  'vocabulary.food': {
    id: 'vocabulary.food',
    label: 'Food & drink',
    competency: 'vocabulary',
    knowledgeIds: ['VOC-0048', 'VOC-0054', 'VOC-0124', 'VOC-0125', 'VOC-0131'],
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
  'grammar.word_order': {
    id: 'grammar.word_order',
    label: 'Word order & postpositions',
    competency: 'grammar',
    knowledgeIds: ['GRM-0006', 'GRM-0011'],
  },
  'grammar.present_tense': {
    id: 'grammar.present_tense',
    label: 'Present tense',
    competency: 'grammar',
    knowledgeIds: ['GRM-0014', 'GRM-0001', 'GRM-0015'],
  },
  'grammar.questions': {
    id: 'grammar.questions',
    label: 'Question words & yes/no',
    competency: 'grammar',
    knowledgeIds: ['GRM-0002', 'GRM-0009'],
  },
  'grammar.negation': {
    id: 'grammar.negation',
    label: 'Negation',
    competency: 'grammar',
    knowledgeIds: ['GRM-0020', 'VOC-0004', 'VOC-0003'],
  },
  'grammar.commands': {
    id: 'grammar.commands',
    label: 'Commands & requests',
    competency: 'grammar',
    knowledgeIds: ['GRM-0021'],
  },
  'grammar.needs': {
    id: 'grammar.needs',
    label: 'Wants & needs',
    competency: 'grammar',
    knowledgeIds: ['GRM-0033', 'GRM-0037'],
  },
  'grammar.past_tense': {
    id: 'grammar.past_tense',
    label: 'Past tense of હોવું',
    competency: 'grammar',
    knowledgeIds: ['GRM-0008'],
  },
  'grammar.future_tense': {
    id: 'grammar.future_tense',
    label: 'Future tense',
    competency: 'grammar',
    knowledgeIds: ['GRM-0026'],
  },
  'conversation.greetings': {
    id: 'conversation.greetings',
    label: 'Greeting exchanges',
    competency: 'conversation',
    knowledgeIds: ['GRM-0003', 'PHR-0001', 'PHR-0004', 'SKL-CONVERSATION', 'SKL-SPEAKING'],
  },
  'conversation.everyday': {
    id: 'conversation.everyday',
    label: 'Everyday conversation',
    competency: 'conversation',
    knowledgeIds: ['PHR-0013', 'PHR-0014', 'GRM-0017', 'SKL-CONVERSATION'],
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
