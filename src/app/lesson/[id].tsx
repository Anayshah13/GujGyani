import { useMemo, useEffect } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { CoreLessonRunner } from '@/components/quiz/CoreLessonRunner';
import { QuizRunner } from '@/components/quiz/QuizRunner';
import { getCoreLessonById } from '@/course/coreCourse';
import { getLevelStatus, hasHearts } from '@/data/progressStore';

/**
 * Routes:
 * - /lesson/core-1-1  → new Core Gujarati lessons (question_bank-backed)
 * - /lesson/1..40     → legacy exercise bank (preserved)
 */
export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const coreLesson = useMemo(() => {
    if (!id || typeof id !== 'string') return undefined;
    if (id.startsWith('core-')) return getCoreLessonById(id);
    return undefined;
  }, [id]);

  const levelNum = useMemo(() => {
    if (coreLesson) return NaN;
    const n = parseInt(id ?? '', 10);
    return Number.isFinite(n) ? n : NaN;
  }, [id, coreLesson]);

  useEffect(() => {
    if (coreLesson) {
      if (coreLesson.activities.length === 0) {
        router.replace('/(tabs)');
      }
      return;
    }
    if (!Number.isFinite(levelNum) || levelNum < 1 || levelNum > 40) {
      router.replace('/(tabs)');
      return;
    }
    if (getLevelStatus(levelNum) === 'locked') {
      router.replace('/(tabs)');
    }
  }, [coreLesson, levelNum, router]);

  if (coreLesson) {
    if (coreLesson.activities.length === 0) return null;
    return <CoreLessonRunner lesson={coreLesson} />;
  }

  if (!Number.isFinite(levelNum) || levelNum < 1 || levelNum > 40) return null;
  if (getLevelStatus(levelNum) === 'locked') return null;

  void hasHearts;
  return <QuizRunner config={{ kind: 'level', level: levelNum }} />;
}
