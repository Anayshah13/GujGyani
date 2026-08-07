import type { SkillEntry, SkillsDataset } from "../dataset/types";

declare const require: (path: string) => unknown;

// Future migration path: JSON -> SQLite -> Retrieval -> Gemma
// Placeholder repository: load the normalized skills dataset directly from JSON for now.
export class SkillsRepository {
  private readonly data: SkillsDataset =
    require("../dataset/intelligence/skills.json") as SkillsDataset;

  getAllSkills(): SkillEntry[] {
    return this.data.skills;
  }

  getSkillById(skillId: string): SkillEntry | undefined {
    return this.data.skills.find(
      (entry: SkillEntry) => entry.skill_id === skillId,
    );
  }

  getSkillCount(): number {
    return this.data.count;
  }
}

export const skillsRepository = new SkillsRepository();
