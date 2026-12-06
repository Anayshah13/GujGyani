import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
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
import {
  checkGemmaModelExists,
  downloadGemmaModel,
  getGemmaStatus,
  getLoadedGemmaContext,
  loadGemmaModel,
  subscribeGemmaStatus,
  unloadGemmaModel,
  type GemmaStatusSnapshot,
} from '@/services/gemma';

async function resetAllLearnerData() {
  // Clear both stores — lesson checkmarks live in mastery, XP/placement in progress.
  await Promise.all([resetProgress(), resetMastery()]);
}

export default function ProfileScreen() {
  const router = useRouter();
  const [, forceUpdate] = useState(0);
  const [resetting, setResetting] = useState(false);
  const [gemma, setGemma] = useState<GemmaStatusSnapshot>(() => getGemmaStatus());
  const [testingGemma, setTestingGemma] = useState(false);
  const [testError, setTestError] = useState<string | null>(null);
  const [testElapsedMs, setTestElapsedMs] = useState<number | null>(null);
  const [testResult, setTestResult] = useState<{
    question: string;
    options: string[];
    answer: string;
  } | null>(null);

  const handleTestGemma = async () => {
    setTestError(null);
    setTestResult(null);
    setTestElapsedMs(null);

    const ctx = getLoadedGemmaContext();
    if (!ctx) {
      setTestError('Gemma model is not loaded. Tap Load Gemma first.');
      return;
    }

    setTestingGemma(true);
    const startMs = Date.now();
    try {
      const res = await ctx.completion({
        messages: [
          {
            role: 'user',
            content:
              'Generate one beginner-level Gujarati multiple-choice question about Gujarati greetings. Return valid JSON with question, options (exactly 4), and answer.',
          },
        ],
        n_predict: 256,
        temperature: 0.3,
      });
      const elapsed = Date.now() - startMs;
      setTestElapsedMs(elapsed);

      const raw = res.text ?? '';
      const start = raw.indexOf('{');
      const end = raw.lastIndexOf('}');
      if (start === -1 || end <= start) {
        setTestError(`Gemma returned non-JSON output: ${raw.slice(0, 120)}`);
        return;
      }

      const parsed = JSON.parse(raw.slice(start, end + 1)) as {
        question?: unknown;
        options?: unknown;
        answer?: unknown;
      };
      if (
        typeof parsed.question !== 'string' ||
        !Array.isArray(parsed.options) ||
        parsed.options.length !== 4 ||
        typeof parsed.answer !== 'string'
      ) {
        setTestError('Gemma JSON missing question, 4 options, or answer.');
        return;
      }

      setTestResult({
        question: parsed.question,
        options: parsed.options.map((o) => String(o)),
        answer: parsed.answer,
      });
    } catch (err) {
      setTestElapsedMs(Date.now() - startMs);
      setTestError(err instanceof Error ? err.message : String(err));
    } finally {
      setTestingGemma(false);
    }
  };

  useEffect(() => {
    const unsubProgress = subscribe(() => forceUpdate((n) => n + 1));
    const unsubMastery = subscribeMastery(() => forceUpdate((n) => n + 1));
    const unsubGemma = subscribeGemmaStatus(setGemma);
    void checkGemmaModelExists();
    return () => {
      unsubProgress();
      unsubMastery();
      unsubGemma();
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

      <View style={[styles.card, { marginTop: Spacing.lg }]}>
        <Text style={styles.cardTitle}>Offline AI (Gemma 4 E2B)</Text>
        <Text style={styles.avgSkill}>
          Status: {gemma.status.replace('_', ' ')}
          {gemma.status === 'downloading'
            ? ` (${Math.round(gemma.downloadProgress * 100)}%)`
            : ''}
        </Text>
        {gemma.error ? (
          <Text style={[styles.avgSkill, { color: Colors.error }]}>{gemma.error}</Text>
        ) : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
          <Pressable
            style={[
              styles.gemmaBtn,
              (gemma.status === 'downloading' ||
                gemma.status === 'ready' ||
                gemma.status === 'loading' ||
                gemma.status === 'loaded') &&
                styles.gemmaBtnDisabled,
            ]}
            disabled={
              gemma.status === 'downloading' ||
              gemma.status === 'ready' ||
              gemma.status === 'loading' ||
              gemma.status === 'loaded'
            }
            onPress={() => {
              void downloadGemmaModel().catch(() => {});
            }}>
            <Text style={styles.gemmaBtnText}>
              {gemma.status === 'downloading'
                ? `Downloading ${Math.round(gemma.downloadProgress * 100)}%`
                : 'Download Gemma'}
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.gemmaBtn,
              gemma.status !== 'ready' && styles.gemmaBtnDisabled,
            ]}
            disabled={gemma.status !== 'ready'}
            onPress={() => {
              void loadGemmaModel().catch(() => {});
            }}>
            <Text style={styles.gemmaBtnText}>
              {gemma.status === 'loading' ? 'Loading…' : 'Load Gemma'}
            </Text>
          </Pressable>

          {gemma.status === 'loaded' ? (
            <Pressable
              style={[styles.gemmaBtn, { backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border }]}
              onPress={() => {
                void unloadGemmaModel().catch(() => {});
              }}>
              <Text style={[styles.gemmaBtnText, { color: Colors.text }]}>Unload</Text>
            </Pressable>
          ) : null}

          <Pressable
            style={[styles.gemmaBtn, testingGemma && styles.gemmaBtnDisabled]}
            disabled={testingGemma}
            onPress={() => {
              void handleTestGemma();
            }}>
            <Text style={styles.gemmaBtnText}>
              {testingGemma ? 'Testing…' : 'Test Gemma'}
            </Text>
          </Pressable>
        </View>

        {testingGemma ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
            <ActivityIndicator size="small" color={Colors.accent} />
            <Text style={styles.avgSkill}>Generating question on-device…</Text>
          </View>
        ) : null}

        {testError ? (
          <Text style={[styles.avgSkill, { color: Colors.error }]}>{testError}</Text>
        ) : null}

        {testResult ? (
          <View style={{ gap: Spacing.xs }}>
            {testElapsedMs !== null ? (
              <Text style={styles.avgSkill}>Generated in {testElapsedMs} ms</Text>
            ) : null}
            <Text style={styles.cardTitle}>{testResult.question}</Text>
            {testResult.options.map((opt, idx) => (
              <Text key={idx} style={styles.avgSkill}>
                {idx + 1}. {opt}
                {opt === testResult.answer ? ' (Answer)' : ''}
              </Text>
            ))}
          </View>
        ) : null}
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
  gemmaBtn: {
    backgroundColor: Colors.accent,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.md,
  },
  gemmaBtnDisabled: {
    opacity: 0.45,
  },
  gemmaBtnText: {
    ...Typography.caption,
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
