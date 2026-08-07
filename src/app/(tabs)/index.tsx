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
import { LessonNode } from '@/components/LessonNode';
import { Mascot } from '@/components/Mascot';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { MOCK_USER } from '@/constants/mockData';
import { COURSE_SECTIONS, LEVELS, getLevelMeta } from '@/data/course';
import {
  getCurrentLevel,
  getCompletedCount,
  getDailyGoal,
  getLearnerBand,
  getLevelStatus,
  getStreak,
  getTotalXP,
  getXPTitle,
  hasCompletedPretest,
  hasHearts,
  subscribe,
} from '@/data/progressStore';
import { useLayout } from '@/hooks/useLayout';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';

export default function LearnScreen() {
  const router = useRouter();
  const { isCompact } = useLayout();
  const [, forceUpdate] = useState(0);
  const cardEnter = useSharedValue(0);

  useEffect(() => {
    return subscribe(() => forceUpdate((n) => n + 1));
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
  const currentLevel = getCurrentLevel();
  const totalXP = getTotalXP();
  const streak = getStreak();
  const completedCount = getCompletedCount();
  const xpTitle = getXPTitle();
  const band = getLearnerBand();
  const currentMeta = getLevelMeta(currentLevel);
  const dailyGoal = getDailyGoal();

  const startLevel = useCallback(
    (level: number) => {
      if (!hasHearts()) {
        Alert.alert(
          'Out of hearts',
          'Hearts refill tomorrow. You can also refill with gems after earning some.'
        );
        return;
      }
      router.push(`/lesson/${level}` as Href);
    },
    [router]
  );

  const handleContinue = useCallback(() => {
    startLevel(currentLevel);
  }, [startLevel, currentLevel]);

  const handlePretest = useCallback(() => {
    router.push('/pretest' as Href);
  }, [router]);

  if (!pretestDone) {
    return (
      <Screen>
        <Animated.View entering={FadeInDown.duration(420).springify()}>
          <AppHeader greeting={`નમસ્તે, ${MOCK_USER.name}!`} title="Welcome to GujGyani" />
        </Animated.View>

        <Animated.View style={[styles.welcomeCard, isCompact && styles.welcomeCardCompact, cardStyle]}>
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
            <Text style={styles.bandLabel}>{band.label}</Text>
            <Text
              style={[styles.levelName, isCompact && styles.levelNameCompact]}
              numberOfLines={2}>
              Level {currentLevel}
              {currentMeta ? ` — ${currentMeta.title}` : ''}
            </Text>
            <Text style={styles.levelMeta} numberOfLines={2}>
              {completedCount} levels completed · {xpTitle.label}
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
            color={dailyGoal.done ? Colors.success : Colors.accent}
          />
        </View>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(180).duration(420)}>
        <PrimaryButton
          label={
            dailyGoal.done
              ? isCompact
                ? `Keep going · L${currentLevel}`
                : `Keep going: Level ${currentLevel}`
              : isCompact
                ? `Continue · L${currentLevel}`
                : `Continue: Level ${currentLevel}${currentMeta ? ` — ${currentMeta.title}` : ''}`
          }
          style={styles.cta}
          onPress={handleContinue}
        />
      </Animated.View>

      {COURSE_SECTIONS.map((section, sectionIndex) => {
        const sectionLevels = LEVELS.filter((l) => l.sectionId === section.id);
        return (
          <Animated.View
            key={section.id}
            entering={FadeInUp.delay(220 + sectionIndex * 80).duration(450)}
            style={styles.unitSection}>
            <View style={styles.sectionHeader}>
              <View style={styles.rail}>
                <View style={[styles.sectionDot, { backgroundColor: Colors.accent }]} />
                <View style={styles.railLine} />
              </View>
              <View style={styles.sectionCopy}>
                <Text style={styles.unitTitle}>{section.title.toUpperCase()}</Text>
                <Text style={styles.unitDesc}>{section.subtitle}</Text>
              </View>
            </View>

            <View style={styles.path}>
              <View style={styles.pathRail}>
                <View style={styles.pathLine} />
              </View>
              <View style={styles.pathNodes}>
                {sectionLevels.map((level, idx) => {
                  const status = getLevelStatus(level.level);
                  return (
                    <LessonNode
                      key={level.level}
                      level={{
                        level: level.level,
                        title: level.title,
                        gujarati: level.gujarati,
                        status,
                      }}
                      isLast={idx === sectionLevels.length - 1}
                      onPress={() => {
                        if (status !== 'locked') startLevel(level.level);
                      }}
                    />
                  );
                })}
              </View>
            </View>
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
    ...Shadows.card,
  },
  welcomeCardCompact: {
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
  },
  heroGlow: {
    marginBottom: Spacing.sm,
  },
  welcomeTitle: {
    ...Typography.title,
    textAlign: 'center',
    color: Colors.accent,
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
    color: Colors.accent,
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
    color: Colors.amber,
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
});
