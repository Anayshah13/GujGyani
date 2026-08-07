import type { PhraseEntry, PhrasesDataset } from "../dataset/types";

declare const require: (path: string) => unknown;

// Future migration path: JSON -> SQLite -> Retrieval -> Gemma
// Placeholder repository: load the normalized phrases dataset directly from JSON for now.
export class PhraseRepository {
  private readonly data: PhrasesDataset =
    require("../dataset/core/phrases.json") as PhrasesDataset;

  getAllPhrases(): PhraseEntry[] {
    return this.data.phrases;
  }

  getPhraseById(phraseId: string): PhraseEntry | undefined {
    return this.data.phrases.find(
      (entry: PhraseEntry) => entry.phrase_id === phraseId,
    );
  }

  getPhraseCount(): number {
    return this.data.count;
  }
}

export const phraseRepository = new PhraseRepository();
