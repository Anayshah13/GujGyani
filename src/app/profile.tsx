import { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AchievementBadge } from '@/components/AchievementBadge';
import { Mascot } from '@/components/Mascot';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { SkillBar } from '@/components/SkillBar';
import { StatPill } from '@/components/StatPill';
import { ACHIEVEMENTS, MOCK_USER } from '@/constants/mockData';
import {
  getCompletedCoreLessons,
  getCompletedSpeakCount,
  resetMastery,
  subscribeMastery,
} from '@/course/masteryStore';
import { ALL_SKILLS, SKILL_LABELS, getAverageSkill } from '@/data/adaptiveEngine';
import {
  getCurrentLevel,
  getGems,
  getLearnerBand,
  getSkills,
  getStreak,
  getTotalXP,
  getXPTitle,
  resetProgress,
  subscribe,
} from '@/data/progressStore';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';

async function resetAllLearnerData() {
  // Clear both stores — lesson checkmarks live in mastery, XP/placement in progress.
  await Promise.all([resetProgress(), resetMastery()]);
}

export default function ProfileScreen() {
  const router = useRouter();
  const [, forceUpdate] = useState(0);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    const unsubProgress = subscribe(() => forceUpdate((n) => n + 1));
    const unsubMastery = subscribeMastery(() => forceUpdate((n) => n + 1));
    return () => {
      unsubProgress();
      unsubMastery();
    };
  }, []);

  const skills = getSkills();
  const totalXP = getTotalXP();
  const streak = getStreak();
  const currentLevel = getCurrentLevel();
  const band = getLearnerBand();
  const xpTitle = getXPTitle();
  const completed = getCompletedCoreLessons().size;
  const speakCompleted = getCompletedSpeakCount();
  const avg = getAverageSkill(skills);
  const gems = getGems();

  const achievements = ACHIEVEMENTS.map((a) => {
    if (a.id === 'first-lesson') return { ...a, earned: completed >= 1 };
    if (a.id === 'streak-3') return { ...a, earned: streak >= 3 };
    if (a.id === 'first-sentence') return { ...a, earned: skills.sentence > 50 };
    if (a.id === 'speak-10') return { ...a, earned: speakCompleted >= 10 };
    return a;
  });

  const runReset = () => {
    if (resetting) return;
    setResetting(true);
    void (async () => {
      try {
        await resetAllLearnerData();
        router.replace('/(tabs)');
      } finally {
        setResetting(false);
      }
    })();
  };

  const confirmResetProgress = () => {
    const message = 'This clears XP, levels, gems, lessons, and placement.';
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(`Reset progress?\n\n${message}`)) {
        runReset();
      }
      return;
    }
    Alert.alert('Reset progress?', message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: runReset,
      },
    ]);
  };

  return (
    <Screen tabBarSpacing={false}>
      <View style={styles.hero}>
        <Mascot size="lg" variant="profile" />
        <Text style={styles.name}>{MOCK_USER.name}</Text>
        <Text style={styles.level}>{xpTitle.label}</Text>
        <Text style={styles.meta}>
          Level {currentLevel} · {band.label}
        </Text>
      </View>

      <View style={styles.stats}>
        <StatPill icon="⚡" label="XP" value={totalXP} tone="accent" style={styles.stat} />
        <StatPill
          icon="🔥"
          label="Streak"
          value={`${streak} days`}
          tone="gold"
          style={styles.stat}
        />
        <StatPill icon="💎" label="Gems" value={gems} tone="gold" style={styles.stat} />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Overall Gujarati progress</Text>
        <ProgressBar
          progress={completed / 40}
          showPercent
          label={`${completed} / 40 lessons completed`}
        />
        <Text style={styles.avgSkill}>Average skill · {avg}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Skills</Text>
        <View style={styles.skills}>
          {ALL_SKILLS.map((key) => (
            <SkillBar key={key} name={SKILL_LABELS[key]} value={skills[key]} />
          ))}
        </View>
      </View>

      <Text style={styles.sectionTitle}>Achievements</Text>
      <View style={styles.achievements}>
        {achievements.map((achievement) => (
          <AchievementBadge key={achievement.id} achievement={achievement} />
        ))}
      </View>

      <Pressable
        style={styles.resetBtn}
        onPress={confirmResetProgress}
        disabled={resetting}
        accessibilityState={{ disabled: resetting }}>
        <Text style={styles.resetText}>{resetting ? 'Resetting…' : 'Reset all progress'}</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.xl,
    paddingTop: Spacing.sm,
  },
  name: {
    ...Typography.hero,
    marginTop: Spacing.sm,
  },
  level: {
    ...Typography.subtitle,
    color: Colors.accent,
  },
  meta: {
    ...Typography.caption,
  },
  stats: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  stat: {
    flex: 1,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radii.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    gap: Spacing.lg,
    marginBottom: Spacing.lg,
    ...Shadows.card,
  },
  cardTitle: {
    ...Typography.subtitle,
  },
  avgSkill: {
    ...Typography.caption,
  },
  skills: {
    gap: Spacing.lg,
  },
  sectionTitle: {
    ...Typography.title,
    fontSize: 20,
    marginBottom: Spacing.md,
  },
  achievements: {
    gap: Spacing.sm,
  },
  resetBtn: {
    marginTop: Spacing.xxl,
    marginBottom: Spacing.xl,
    alignItems: 'center',
    padding: Spacing.md,
  },
  resetText: {
    ...Typography.body,
    color: Colors.error,
    fontWeight: '700',
  },
});
