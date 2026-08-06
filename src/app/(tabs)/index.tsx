import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';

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
  getLearnerBand,
  getLevelStatus,
  getStreak,
  getTotalXP,
  getXPTitle,
  hasCompletedPretest,
  subscribe,
} from '@/data/progressStore';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';

export default function LearnScreen() {
  const router = useRouter();
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    return subscribe(() => forceUpdate((n) => n + 1));
  }, []);

  const pretestDone = hasCompletedPretest();
  const currentLevel = getCurrentLevel();
  const totalXP = getTotalXP();
  const streak = getStreak();
  const completedCount = getCompletedCount();
  const xpTitle = getXPTitle();
  const band = getLearnerBand();
  const currentMeta = getLevelMeta(currentLevel);

  const handleLevelPress = useCallback(
    (level: number) => {
      router.push(`/lesson/${level}` as Href);
    },
    [router]
  );

  const handleContinue = useCallback(() => {
    router.push(`/lesson/${currentLevel}` as Href);
  }, [router, currentLevel]);

  const handlePretest = useCallback(() => {
    router.push('/pretest' as Href);
  }, [router]);

  if (!pretestDone) {
    return (
      <Screen>
        <AppHeader greeting={`નમસ્તે, ${MOCK_USER.name}!`} title="Welcome to GujGyani" />
        <View style={styles.welcomeCard}>
          <Mascot size="lg" />
          <Text style={styles.welcomeTitle}>Find your starting point</Text>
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
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <AppHeader
        greeting={`નમસ્તે, ${MOCK_USER.name}!`}
        title="Your learning path"
        showStats
        streak={streak}
        xp={totalXP}
      />

      <View style={styles.levelCard}>
        <View style={styles.levelTop}>
          <View style={styles.levelCopy}>
            <Text style={styles.bandLabel}>{band.label}</Text>
            <Text style={styles.levelName}>
              Level {currentLevel}
              {currentMeta ? ` — ${currentMeta.title}` : ''}
            </Text>
            <Text style={styles.levelMeta}>
              {completedCount} levels completed · {xpTitle.label}
            </Text>
          </View>
          <Mascot size="md" />
        </View>
        <ProgressBar
          progress={xpTitle.progress / 100}
          label={`${totalXP} XP · next title at ${xpTitle.nextAt}`}
          showPercent
        />
      </View>

      <PrimaryButton
        label={`Continue: Level ${currentLevel}${currentMeta ? ` — ${currentMeta.title}` : ''}`}
        style={styles.cta}
        onPress={handleContinue}
      />

      {COURSE_SECTIONS.map((section) => {
        const sectionLevels = LEVELS.filter((l) => l.sectionId === section.id);
        return (
          <View key={section.id} style={styles.unitSection}>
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
                        if (status !== 'locked') handleLevelPress(level.level);
                      }}
                    />
                  );
                })}
              </View>
            </View>
          </View>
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
  welcomeTitle: {
    ...Typography.title,
    textAlign: 'center',
    color: Colors.accent,
    fontSize: 24,
    marginTop: Spacing.sm,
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
  levelTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.md,
  },
  levelCopy: {
    flex: 1,
    gap: 3,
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
  levelMeta: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  cta: {
    marginBottom: Spacing.xxl,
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
  },
  unitTitle: {
    ...Typography.label,
    color: Colors.text,
    letterSpacing: 1,
  },
  unitDesc: {
    ...Typography.subtitle,
    fontSize: 20,
  },
  path: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  pathRail: {
    width: 14,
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
  },
});
