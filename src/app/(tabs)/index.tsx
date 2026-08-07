import { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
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
import { BrandMark } from '@/components/BrandMark';
import { LessonNode } from '@/components/LessonNode';
import { Mascot } from '@/components/Mascot';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { MOCK_USER } from '@/constants/mockData';
import {
  CORE_COURSE,
  getNextPlayableLesson,
  isLessonUnlocked,
} from '@/course/coreCourse';
import {
  ALL_CONTEXT_PATHS,
  getCompletedCoreLessons,
  subscribeMastery,
} from '@/course';
import type { CourseLesson } from '@/course/types';
import type { LevelStatus } from '@/data/progressStore';
import {
  getDailyGoal,
  getStreak,
  getTotalXP,
  getXPTitle,
  hasCompletedPretest,
  hasHearts,
  subscribe,
} from '@/data/progressStore';
import { useLayout } from '@/hooks/useLayout';
import { Brand, Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';

function lessonStatus(
  lesson: CourseLesson,
  completed: Set<string>,
  currentId: string | undefined
): LevelStatus {
  if (lesson.activities.length === 0 || lesson.contentStatus === 'planned') {
    return 'locked';
  }
  if (completed.has(lesson.id)) return 'completed';
  if (!isLessonUnlocked(lesson, completed)) return 'locked';
  if (lesson.id === currentId) return 'current';
  return 'available';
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
  const streak = getStreak();
  const xpTitle = getXPTitle();
  const dailyGoal = getDailyGoal();
  const completed = getCompletedCoreLessons();
  const nextLesson = getNextPlayableLesson(completed);
  const completedCount = completed.size;

  const startLesson = useCallback(
    (lessonId: string) => {
      if (!hasHearts()) {
        Alert.alert(
          'Out of hearts',
          'Hearts refill tomorrow. You can also refill with gems after earning some.'
        );
        return;
      }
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
          <View style={styles.brandStamp}>
            <BrandMark size="md" />
            <Text style={styles.brandTagline}>{Brand.tagline}</Text>
          </View>
          <View style={styles.heroGlow}>
            <Mascot size={isCompact ? 'lg' : 'hero'} variant="hero" />
          </View>
          <Text style={[styles.welcomeTitle, isCompact && styles.welcomeTitleCompact]}>
            Find your starting point
          </Text>
          <Text style={styles.welcomeBody}>
            We will find the right starting point for your Gujarati with a quick placement test.
          </Text>
          <PrimaryButton
            label="Take Placement Test"
            showStar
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
        <AppHeader
          greeting={`નમસ્તે, ${MOCK_USER.name}!`}
          title="Your learning path"
          showStats
          streak={streak}
          xp={totalXP}
        />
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
              {completedCount} lessons completed · {xpTitle.label}
            </Text>
          </View>
          <Mascot size={isCompact ? 'sm' : 'md'} variant="face" />
        </View>
        <ProgressBar
          progress={xpTitle.progress / 100}
          label={`${totalXP} XP · next title at ${xpTitle.nextAt}`}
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
            color={dailyGoal.done ? Colors.success : Colors.kesar}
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

      {CORE_COURSE.stages.map((stage, stageIndex) => (
        <Animated.View
          key={stage.id}
          entering={FadeInUp.delay(220 + stageIndex * 80).duration(450)}
          style={styles.unitSection}>
          <View style={styles.sectionHeader}>
            <View style={styles.rail}>
                <View style={[styles.sectionDot, { backgroundColor: Colors.kesar }]} />
              <View style={styles.railLine} />
            </View>
            <View style={styles.sectionCopy}>
              <Text style={styles.unitTitle}>{stage.title.toUpperCase()}</Text>
              <Text style={styles.unitDesc}>{stage.subtitle}</Text>
            </View>
          </View>

          {stage.units.map((unit) => (
            <View key={unit.id} style={styles.unitBlock}>
              <Text style={styles.unitName}>
                {unit.title}
                {unit.contentStatus === 'planned' ? ' · planned' : ''}
              </Text>
              <View style={styles.path}>
                <View style={styles.pathRail}>
                  <View style={styles.pathLine} />
                </View>
                <View style={styles.pathNodes}>
                  {unit.lessons.map((lesson, idx) => {
                    const status = lessonStatus(lesson, completed, nextLesson?.id);
                    return (
                      <LessonNode
                        key={lesson.id}
                        level={{
                          level: idx + 1,
                          title: lesson.title,
                          gujarati: lesson.gujarati,
                          status,
                        }}
                        isLast={idx === unit.lessons.length - 1}
                        onPress={() => {
                          if (status !== 'locked') startLesson(lesson.id);
                        }}
                      />
                    );
                  })}
                </View>
              </View>
            </View>
          ))}
        </Animated.View>
      ))}

      <Animated.View entering={FadeInUp.delay(500).duration(420)} style={styles.goalsCard}>
        <Text style={styles.goalsTitle}>Learning goals</Text>
        <Text style={styles.goalsBody}>
          Same Core Gujarati model, specialized later for real-world roles.
        </Text>
        {ALL_CONTEXT_PATHS.filter((p) => p.goal !== 'general').map((path) => (
          <View key={path.id} style={styles.goalRow}>
            <Text style={styles.goalName}>{path.title}</Text>
            <Text style={styles.goalStatus}>Architecture ready · content planned</Text>
          </View>
        ))}
      </Animated.View>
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
  brandStamp: {
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  brandTagline: {
    ...Typography.caption,
    color: Colors.accentMid,
    fontWeight: '600',
  },
  heroGlow: {
    marginBottom: Spacing.sm,
  },
  welcomeTitle: {
    ...Typography.title,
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
    borderLeftWidth: 4,
    borderLeftColor: Colors.kesar,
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
    color: Colors.kesarDeep,
  },
  cta: {
    marginBottom: Spacing.xl,
  },
  unitSection: {
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  rail: {
    width: 14,
    alignItems: 'center',
    paddingTop: 6,
  },
  sectionDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  railLine: {
    width: 2,
    flex: 1,
    minHeight: 8,
    backgroundColor: 'transparent',
  },
  sectionCopy: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  unitTitle: {
    ...Typography.label,
    color: Colors.text,
    letterSpacing: 1,
  },
  unitDesc: {
    ...Typography.subtitle,
    fontSize: 18,
  },
  unitBlock: {
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  unitName: {
    ...Typography.label,
    color: Colors.textSecondary,
    marginLeft: Spacing.xl,
    marginBottom: 4,
  },
  path: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  pathRail: {
    width: 12,
    alignItems: 'center',
  },
  pathLine: {
    width: 2,
    flex: 1,
    backgroundColor: Colors.pathLine,
    borderRadius: 1,
    marginTop: -Spacing.sm,
    marginBottom: Spacing.sm,
  },
  pathNodes: {
    flex: 1,
    minWidth: 0,
  },
  goalsCard: {
    backgroundColor: Colors.card,
    borderRadius: Radii.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    gap: Spacing.sm,
    marginBottom: Spacing.huge,
    ...Shadows.soft,
  },
  goalsTitle: {
    ...Typography.subtitle,
    fontSize: 18,
  },
  goalsBody: {
    ...Typography.caption,
    marginBottom: Spacing.sm,
  },
  goalRow: {
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: 2,
  },
  goalName: {
    ...Typography.body,
    fontWeight: '700',
  },
  goalStatus: {
    ...Typography.caption,
    color: Colors.muted,
  },
});
