import type { CulturalNoteEntry, CulturalNotesDataset } from "../dataset/types";

declare const require: (path: string) => unknown;

// Future migration path: JSON -> SQLite -> Retrieval -> Gemma
// Placeholder repository: load the normalized cultural notes dataset directly from JSON for now.
export class CulturalNoteRepository {
  private readonly data: CulturalNotesDataset =
    require("../dataset/content/cultural_notes.json") as CulturalNotesDataset;

  getAllCulturalNotes(): CulturalNoteEntry[] {
    return this.data.cultural_notes;
  }

  getCulturalNoteById(culturalNoteId: string): CulturalNoteEntry | undefined {
    return this.data.cultural_notes.find(
      (entry: CulturalNoteEntry) => entry.cultural_note_id === culturalNoteId,
    );
  }

  getCulturalNoteCount(): number {
    return this.data.count;
  }
}

export const culturalNoteRepository = new CulturalNoteRepository();
