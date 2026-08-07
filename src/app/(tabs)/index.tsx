import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import Animated, {
  Easing,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { AppHeader } from '@/components/AppHeader';
import { LessonPath, type PathItem } from '@/components/LessonPath';
import { Mascot } from '@/components/Mascot';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { MOCK_USER } from '@/constants/mockData';
import {
  CORE_COURSE,
  getCourseCompletion,
  getNextPlayableLesson,
  getStageCompletion,
  getUnitCompletion,
  isLessonUnlocked,
} from '@/course/coreCourse';
import {
  getCompletedCoreLessons,
  subscribeMastery,
} from '@/course';
import type { CourseLesson, CourseStage, CourseUnit } from '@/course/types';
import type { LevelStatus } from '@/data/progressStore';
import {
  getDailyGoal,
  getTotalXP,
  getXPTitle,
  hasCompletedPretest,
  subscribe,
} from '@/data/progressStore';
import { useLayout } from '@/hooks/useLayout';
import { Brand, Colors, Fonts, Radii, Shadows, Spacing, Typography } from '@/constants/theme';

function isPlayableLesson(lesson: CourseLesson): boolean {
  return lesson.activities.length > 0 && lesson.contentStatus !== 'planned';
}

function visibleUnits(stage: CourseStage): CourseUnit[] {
  return stage.units
    .map((unit) => ({
      ...unit,
      lessons: unit.lessons.filter(isPlayableLesson),
    }))
    .filter((unit) => unit.lessons.length > 0);
}

function visibleStages(): CourseStage[] {
  return CORE_COURSE.stages
    .map((stage) => ({
      ...stage,
      units: visibleUnits(stage),
    }))
    .filter((stage) => stage.units.length > 0);
}

function lessonStatus(
  lesson: CourseLesson,
  completed: Set<string>,
  currentId: string | undefined
): LevelStatus {
  if (!isPlayableLesson(lesson)) {
    return 'locked';
  }
  if (completed.has(lesson.id)) return 'completed';
  if (!isLessonUnlocked(lesson, completed)) return 'locked';
  if (lesson.id === currentId) return 'current';
  return 'available';
}

function buildUnitPath(
  unit: CourseUnit,
  completed: Set<string>,
  currentId: string | undefined,
  onLesson: (id: string) => void
): PathItem[] {
  const unitStats = getUnitCompletion(unit, completed);
  const lessons: PathItem[] = unit.lessons.map((lesson, idx) => {
    const status = lessonStatus(lesson, completed, currentId);
    return {
      id: lesson.id,
      level: idx + 1,
      title: lesson.title,
      gujarati: lesson.gujarati,
      status,
      onPress: () => {
        if (status !== 'locked') onLesson(lesson.id);
      },
    };
  });

  const checkpointStatus: LevelStatus =
    unitStats.total > 0 && unitStats.done === unitStats.total
      ? 'completed'
      : unitStats.done > 0
        ? 'available'
        : lessons.some((l) => l.status === 'locked') && unitStats.done === 0
          ? 'locked'
          : 'available';

  lessons.push({
    id: `${unit.id}-checkpoint`,
    level: unit.lessons.length + 1,
    title: `${unit.title} checkpoint`,
    gujarati: `${unitStats.percent}%`,
    status: checkpointStatus,
    variant: 'checkpoint',
    badgeLabel: `${unitStats.done}/${unitStats.total} · ${unitStats.percent}%`,
  });

  return lessons;
}

export default function LearnScreen() {
  const router = useRouter();
  const { isCompact } = useLayout();
  const [, forceUpdate] = useState(0);
  const cardEnter = useSharedValue(0);

  useEffect(() => {
    const unsubProgress = subscribe(() => forceUpdate((n) => n + 1));
    const unsubMastery = subscribeMastery(() => forceUpdate((n) => n + 1));
    return () => {
      unsubProgress();
      unsubMastery();
    };
  }, []);

  useEffect(() => {
    cardEnter.value = withDelay(
      80,
      withTiming(1, { duration: 520, easing: Easing.out(Easing.cubic) })
    );
  }, [cardEnter]);

  const cardStyle = useAnimatedStyle(() => ({
    opacity: cardEnter.value,
    transform: [{ translateY: (1 - cardEnter.value) * 18 }, { scale: 0.97 + cardEnter.value * 0.03 }],
  }));

  const pretestDone = hasCompletedPretest();
  const totalXP = getTotalXP();
  const xpTitle = getXPTitle();
  const dailyGoal = getDailyGoal();
  const completed = getCompletedCoreLessons();
  const nextLesson = getNextPlayableLesson(completed);
  const courseStats = getCourseCompletion(completed);
  const stages = visibleStages();

  const startLesson = useCallback(
    (lessonId: string) => {
      router.push(`/lesson/${lessonId}` as Href);
    },
    [router]
  );

  const handleContinue = useCallback(() => {
    if (nextLesson) startLesson(nextLesson.id);
  }, [startLesson, nextLesson]);

  const handlePretest = useCallback(() => {
    router.push('/pretest' as Href);
  }, [router]);

  if (!pretestDone) {
    return (
      <Screen>
        <Animated.View entering={FadeInDown.duration(420).springify()}>
          <AppHeader greeting={`નમસ્તે, ${MOCK_USER.name}!`} title={`Welcome to ${Brand.name}`} />
        </Animated.View>

        <Animated.View style={[styles.welcomeCard, isCompact && styles.welcomeCardCompact, cardStyle]}>
          <View style={styles.heroGlow}>
            <Mascot size={isCompact ? 'lg' : 'hero'} variant="hero" />
          </View>
          <Text style={styles.brandTagline}>{Brand.tagline}</Text>
          <Text style={[styles.welcomeTitle, isCompact && styles.welcomeTitleCompact]}>
            Find your starting point
          </Text>
          <Text style={styles.welcomeBody}>
            We will find the right starting point for your Gujarati with a quick placement test.
          </Text>
          <PrimaryButton
            label="Take Placement Test"
            onPress={handlePretest}
            style={styles.welcomeCta}
          />
          <Text style={styles.welcomeMeta}>About 3 minutes · 8 questions</Text>
        </Animated.View>
      </Screen>
    );
  }

  return (
    <Screen>
      <Animated.View entering={FadeInDown.duration(400)}>
        <AppHeader greeting={`નમસ્તે, ${MOCK_USER.name}!`} title="Your learning path" />
      </Animated.View>

      <Animated.View style={[styles.levelCard, isCompact && styles.levelCardCompact, cardStyle]}>
        <View style={styles.levelTop}>
          <View style={styles.levelCopy}>
            <Text style={styles.bandLabel}>Core Gujarati</Text>
            <Text
              style={[styles.levelName, isCompact && styles.levelNameCompact]}
              numberOfLines={2}>
              {nextLesson ? nextLesson.title : 'Path complete'}
              {nextLesson ? ` — ${nextLesson.gujarati}` : ''}
            </Text>
            <Text style={styles.levelMeta} numberOfLines={2}>
              {courseStats.done} / {courseStats.total} lessons · {courseStats.percent}% complete
            </Text>
          </View>
          <Mascot size={isCompact ? 'sm' : 'md'} variant="teach" />
        </View>
        <ProgressBar
          progress={courseStats.percent / 100}
          label={`${xpTitle.label} · ${totalXP} XP`}
          showPercent
        />
        <View style={styles.dailyBlock}>
          <Text style={styles.dailyLabel}>
            {`Today's goal${dailyGoal.done ? ' · done' : ''}`}
          </Text>
          <ProgressBar
            progress={dailyGoal.progress}
            label={`${dailyGoal.count} / ${dailyGoal.target} questions`}
            showPercent
            color={dailyGoal.done ? Colors.success : Colors.accent}
          />
        </View>
      </Animated.View>

      {nextLesson ? (
        <Animated.View entering={FadeInUp.delay(180).duration(420)}>
          <PrimaryButton
            label={
              dailyGoal.done
                ? `Keep going · ${nextLesson.title}`
                : `Continue · ${nextLesson.title}`
            }
            style={styles.cta}
            onPress={handleContinue}
          />
        </Animated.View>
      ) : null}

      {stages.map((stage, stageIndex) => {
        const stageStats = getStageCompletion(stage, completed);
        return (
          <Animated.View
            key={stage.id}
            entering={FadeInUp.delay(220 + stageIndex * 80).duration(450)}
            style={styles.unitSection}>
            <View style={styles.stageBanner}>
              <View style={styles.stageBannerAccent} />
              <View style={styles.sectionCopy}>
                <Text style={styles.unitTitle}>Stage {stageIndex + 1}</Text>
                <Text style={styles.unitDesc}>{stage.title}</Text>
                <Text style={styles.stageSubtitle}>{stage.subtitle}</Text>
                <ProgressBar
                  progress={stageStats.percent / 100}
                  label={`${stageStats.done}/${stageStats.total} lessons · ${stageStats.percent}%`}
                  showPercent
                  height={8}
                  style={styles.stageBar}
                />
              </View>
            </View>

            {stage.units.map((unit) => {
              const unitStats = getUnitCompletion(unit, completed);
              return (
                <View key={unit.id} style={styles.unitBlock}>
                  <View style={styles.unitHeader}>
                    <View style={styles.unitHeaderCopy}>
                      <Text style={styles.unitName}>{unit.title}</Text>
                      {unit.subtitle ? (
                        <Text style={styles.unitSub} numberOfLines={1}>
                          {unit.subtitle}
                        </Text>
                      ) : null}
                    </View>
                    <View
                      style={[
                        styles.unitPercentPill,
                        unitStats.percent === 100 && styles.unitPercentPillDone,
                      ]}>
                      <Text
                        style={[
                          styles.unitPercentText,
                          unitStats.percent === 100 && styles.unitPercentTextDone,
                        ]}>
                        {unitStats.percent}%
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.unitProgressMeta}>
                    {unitStats.done}/{unitStats.total} complete
                  </Text>
                  <View style={styles.pathPanel}>
                    <LessonPath
                      items={buildUnitPath(unit, completed, nextLesson?.id, startLesson)}
                    />
                  </View>
                </View>
              );
            })}
          </Animated.View>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  welcomeCard: {
    backgroundColor: Colors.card,
    borderRadius: Radii.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.huge,
    paddingHorizontal: Spacing.xxl,
    gap: Spacing.md,
    alignItems: 'center',
    overflow: 'hidden',
    ...Shadows.card,
  },
  welcomeCardCompact: {
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
  },
  brandTagline: {
    ...Typography.caption,
    color: Colors.tealMid,
    fontWeight: '600',
    textAlign: 'center',
  },
  heroGlow: {
    marginBottom: Spacing.xs,
  },
  welcomeTitle: {
    ...Typography.title,
    fontFamily: Fonts.display,
    textAlign: 'center',
    color: Colors.accentDeep,
    fontSize: 24,
    marginTop: Spacing.sm,
  },
  welcomeTitleCompact: {
    fontSize: 20,
  },
  welcomeBody: {
    ...Typography.body,
    textAlign: 'center',
    marginBottom: Spacing.sm,
    maxWidth: 360,
  },
  welcomeCta: {
    alignSelf: 'stretch',
    marginTop: Spacing.sm,
  },
  welcomeMeta: {
    ...Typography.caption,
    marginTop: Spacing.xs,
  },
  levelCard: {
    backgroundColor: Colors.card,
    borderRadius: Radii.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    gap: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadows.card,
  },
  levelCardCompact: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  levelTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.md,
  },
  levelCopy: {
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  bandLabel: {
    ...Typography.label,
    color: Colors.muted,
  },
  levelName: {
    ...Typography.title,
    fontFamily: Fonts.display,
    color: Colors.accentDeep,
    fontSize: 22,
  },
  levelNameCompact: {
    fontSize: 18,
  },
  levelMeta: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  dailyBlock: {
    gap: Spacing.sm,
  },
  dailyLabel: {
    ...Typography.label,
    color: Colors.tealMid,
  },
  cta: {
    marginBottom: Spacing.xl,
  },
  unitSection: {
    marginBottom: Spacing.xxl,
    gap: Spacing.lg,
  },
  stageBanner: {
    flexDirection: 'row',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: Radii.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    ...Shadows.card,
  },
  stageBannerAccent: {
    width: 5,
    borderRadius: Radii.full,
    backgroundColor: Colors.accent,
  },
  sectionCopy: {
    flex: 1,
    gap: Spacing.sm,
    minWidth: 0,
  },
  unitTitle: {
    ...Typography.label,
    color: Colors.accent,
    letterSpacing: 1.1,
  },
  unitDesc: {
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: -0.35,
    color: Colors.accentDeep,
  },
  stageSubtitle: {
    ...Typography.body,
    marginTop: -2,
  },
  stageBar: {
    marginTop: Spacing.xs,
  },
  unitBlock: {
    gap: Spacing.xs,
  },
  unitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingHorizontal: Spacing.sm,
  },
  unitHeaderCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  unitName: {
    fontFamily: Fonts.title,
    fontSize: 17,
    letterSpacing: -0.2,
    color: Colors.text,
  },
  unitSub: {
    ...Typography.caption,
  },
  unitPercentPill: {
    backgroundColor: Colors.tealSoft,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.full,
  },
  unitPercentPillDone: {
    backgroundColor: Colors.successSoft,
  },
  unitPercentText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Colors.teal,
    fontVariant: ['tabular-nums'],
  },
  unitPercentTextDone: {
    color: Colors.success,
  },
  unitProgressMeta: {
    ...Typography.caption,
    paddingHorizontal: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  pathPanel: {
    backgroundColor: Colors.bgSoft,
    borderRadius: Radii.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xs,
    overflow: 'hidden',
  },
});
