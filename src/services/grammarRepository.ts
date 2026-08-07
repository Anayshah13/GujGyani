import type { GrammarDataset, GrammarEntry } from "../dataset/types";

declare const require: (path: string) => unknown;

// Future migration path: JSON -> SQLite -> Retrieval -> Gemma
// Placeholder repository: load the normalized grammar dataset directly from JSON for now.
export class GrammarRepository {
  private readonly data: GrammarDataset =
    require("../dataset/core/grammar.json") as GrammarDataset;

  getAllGrammar(): GrammarEntry[] {
    return this.data.grammar;
  }

  getGrammarById(grammarId: string): GrammarEntry | undefined {
    return this.data.grammar.find(
      (entry: GrammarEntry) => entry.grammar_id === grammarId,
    );
  }

  getGrammarCount(): number {
    return this.data.count;
  }
}

export const grammarRepository = new GrammarRepository();
