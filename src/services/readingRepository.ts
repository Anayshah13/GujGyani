import type { ReadingDataset, ReadingEntry } from "../dataset/types";

declare const require: (path: string) => unknown;

// Future migration path: JSON -> SQLite -> Retrieval -> Gemma
// Placeholder repository: load the normalized reading dataset directly from JSON for now.
export class ReadingRepository {
  private readonly data: ReadingDataset =
    require("../dataset/content/reading.json") as ReadingDataset;

  getAllReadings(): ReadingEntry[] {
    return this.data.reading;
  }

  getReadingById(readingId: string): ReadingEntry | undefined {
    return this.data.reading.find(
      (entry: ReadingEntry) => entry.reading_id === readingId,
    );
  }

  getReadingCount(): number {
    return this.data.count;
  }
}

export const readingRepository = new ReadingRepository();
