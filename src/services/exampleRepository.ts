import type { ExampleEntry, ExamplesDataset } from "../dataset/types";

declare const require: (path: string) => unknown;

// Future migration path: JSON -> SQLite -> Retrieval -> Gemma
// Placeholder repository: load the normalized examples dataset directly from JSON for now.
export class ExampleRepository {
  private readonly data: ExamplesDataset =
    require("../dataset/core/examples.json") as ExamplesDataset;

  getAllExamples(): ExampleEntry[] {
    return this.data.examples;
  }

  getExampleById(exampleId: string): ExampleEntry | undefined {
    return this.data.examples.find(
      (entry: ExampleEntry) => entry.example_id === exampleId,
    );
  }

  getExampleCount(): number {
    return this.data.count;
  }
}

export const exampleRepository = new ExampleRepository();
