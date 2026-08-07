import type { LessonRecord, LessonsDataset } from "../dataset/types";

declare const require: (path: string) => unknown;

// Future migration path: JSON -> SQLite -> Retrieval -> Gemma
// Placeholder repository: load the normalized lesson dataset directly from JSON for now.
export class LessonRepository {
  private readonly data: LessonsDataset =
    require("../dataset/core/lessons.json") as LessonsDataset;

  getAllLessons(): LessonRecord[] {
    return this.data.lessons;
  }

  getLessonById(lessonId: string): LessonRecord | undefined {
    return this.data.lessons.find(
      (lesson: LessonRecord) => lesson.lesson_id === lessonId,
    );
  }

  getLessonCount(): number {
    return this.data.count;
  }
}

export const lessonRepository = new LessonRepository();
