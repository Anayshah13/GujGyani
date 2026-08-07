import { useMemo } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';

import { QuizRunner } from '@/components/quiz/QuizRunner';
import { getLevelStatus, hasHearts } from '@/data/progressStore';

export default function LevelScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const levelNum = useMemo(() => {
    const n = parseInt(id ?? '', 10);
    return Number.isFinite(n) ? n : NaN;
  }, [id]);

  useEffect(() => {
    if (!Number.isFinite(levelNum) || levelNum < 1 || levelNum > 40) {
      router.replace('/(tabs)');
      return;
    }
    if (getLevelStatus(levelNum) === 'locked') {
      router.replace('/(tabs)');
    }
  }, [levelNum, router]);

  if (!Number.isFinite(levelNum) || levelNum < 1 || levelNum > 40) return null;
  if (getLevelStatus(levelNum) === 'locked') return null;

  // Still allow viewing out-of-hearts UI inside QuizRunner
  void hasHearts;

  return <QuizRunner config={{ kind: 'level', level: levelNum }} />;
}
