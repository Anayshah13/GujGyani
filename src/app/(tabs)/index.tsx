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
            We will find the right starting point for your Gujarati with a quick placement
            test.
          </Text>
          <PrimaryButton label="Take Placement Test" onPress={handlePretest} />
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
            <Text style={Typography.label}>{band.label}</Text>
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
              <View style={[styles.sectionDot, { backgroundColor: section.color }]} />
              <View style={styles.sectionCopy}>
                <Text style={styles.unitTitle}>{section.title.toUpperCase()}</Text>
                <Text style={styles.unitDesc}>{section.subtitle}</Text>
              </View>
            </View>

            <View style={styles.path}>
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
    padding: Spacing.xxl,
    gap: Spacing.lg,
    alignItems: 'center',
    ...Shadows.card,
  },
  welcomeTitle: {
    ...Typography.title,
    textAlign: 'center',
    color: Colors.burnt,
  },
  welcomeBody: {
    ...Typography.body,
    textAlign: 'center',
    marginBottom: Spacing.sm,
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
    gap: 2,
  },
  levelName: {
    ...Typography.title,
    color: Colors.burnt,
    fontSize: 20,
  },
  levelMeta: {
    ...Typography.caption,
  },
  cta: {
    marginBottom: Spacing.xxl,
  },
  unitSection: {
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  sectionDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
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
    ...Typography.body,
    fontSize: 14,
  },
  path: {
    paddingBottom: Spacing.md,
  },
});
