import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo } from 'react';

import { QuizRunner } from '@/components/quiz/QuizRunner';
import type { PracticeMode } from '@/data/quizEngine';

export default function DrillScreen() {
  const { mode } = useLocalSearchParams<{ mode: string }>();
  const router = useRouter();

  const practiceMode = useMemo<PracticeMode | null>(() => {
    if (mode === 'weak' || mode === 'revision') return mode;
    return null;
  }, [mode]);

  useEffect(() => {
    if (!practiceMode) router.replace('/(tabs)/practice');
  }, [practiceMode, router]);

  if (!practiceMode) return null;

  return <QuizRunner config={{ kind: 'practice', mode: practiceMode }} />;
}
