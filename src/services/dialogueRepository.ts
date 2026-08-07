import type { DialogueEntry, DialoguesDataset } from "../dataset/types";

declare const require: (path: string) => unknown;

// Future migration path: JSON -> SQLite -> Retrieval -> Gemma
// Placeholder repository: load the normalized dialogue dataset directly from JSON for now.
export class DialogueRepository {
  private readonly data: DialoguesDataset =
    require("../dataset/content/dialogues.json") as DialoguesDataset;

  getAllDialogues(): DialogueEntry[] {
    return this.data.dialogues;
  }

  getDialogueById(dialogueId: string): DialogueEntry | undefined {
    return this.data.dialogues.find(
      (entry: DialogueEntry) => entry.dialogue_id === dialogueId,
    );
  }

  getDialogueCount(): number {
    return this.data.count;
  }
}

export const dialogueRepository = new DialogueRepository();
