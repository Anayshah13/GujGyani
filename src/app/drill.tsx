import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo } from 'react';

import { QuizRunner } from '@/components/quiz/QuizRunner';
import { isGovernmentTrackId } from '@/data/governmentJobs';
import type { PracticeMode } from '@/data/quizEngine';

export default function DrillScreen() {
  const { mode, track } = useLocalSearchParams<{ mode?: string; track?: string }>();
  const router = useRouter();

  const careerTrack = useMemo(() => {
    if (mode === 'career' && track && isGovernmentTrackId(track)) return track;
    return null;
  }, [mode, track]);

  const practiceMode = useMemo<PracticeMode | null>(() => {
    if (mode === 'weak' || mode === 'revision') return mode;
    return null;
  }, [mode]);

  useEffect(() => {
    if (!practiceMode && !careerTrack) router.replace('/(tabs)/practice');
  }, [practiceMode, careerTrack, router]);

  if (careerTrack) {
    return <QuizRunner config={{ kind: 'career', track: careerTrack }} />;
  }

  if (!practiceMode) return null;

  return <QuizRunner config={{ kind: 'practice', mode: practiceMode }} />;
}
