import type { VocabularyDataset, VocabularyEntry } from "../dataset/types";

declare const require: (path: string) => unknown;

// Future migration path: JSON -> SQLite -> Retrieval -> Gemma
// Placeholder repository: load the normalized vocabulary dataset directly from JSON for now.
export class VocabularyRepository {
  private readonly data: VocabularyDataset =
    require("../dataset/core/vocabulary.json") as VocabularyDataset;

  getAllVocabulary(): VocabularyEntry[] {
    return this.data.vocabulary;
  }

  getVocabularyById(vocabularyId: string): VocabularyEntry | undefined {
    return this.data.vocabulary.find(
      (entry: VocabularyEntry) => entry.vocabulary_id === vocabularyId,
    );
  }

  getVocabularyCount(): number {
    return this.data.count;
  }
}

export const vocabularyRepository = new VocabularyRepository();
