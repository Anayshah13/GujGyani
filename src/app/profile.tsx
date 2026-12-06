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
  generateGujaratiQuestionFromContext,
  getGemmaStatus,
  getLoadedGemmaContext,
  loadGemmaModel,
  subscribeGemmaStatus,
  unloadGemmaModel,
  type GemmaStatusSnapshot,
} from '@/services/gemma';
import { getKnowledgeRetriever } from '@/knowledge/retriever';

let inferenceInFlight: Promise<unknown> | null = null;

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
    tests: Array<{
      name: string;
      prompt: string;
      nPredict: number;
      promptTokens: number | null;
      outputTokens: number | null;
      elapsedMs: number;
      text: string | null;
      error: string | null;
    }>;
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
    if (inferenceInFlight) {
      setTestError(
        'Previous native inference is still running in the background. Wait for it to finish before testing again.'
      );
      return;
    }

    const specs = [
      { name: 'Test A', prompt: 'Reply with exactly: HELLO', nPredict: 16 },
      { name: 'Test B', prompt: 'ગુજરાતીમાં નમસ્તે લખો.', nPredict: 16 },
      {
        name: 'Test C',
        prompt: 'ગુજરાતી અભિવાદન વિશે એક પ્રશ્ન બનાવો.',
        nPredict: 32,
      },
    ];

    setTestingGemma(true);
    const totalStart = Date.now();
    const results: NonNullable<typeof testResult>['tests'] = [];

    try {
      for (const spec of specs) {
        let promptTokens: number | null = null;
        try {
          const tok = await ctx.tokenize(spec.prompt);
          promptTokens = tok.tokens?.length ?? null;
        } catch {
          promptTokens = null;
        }

        console.log(
          `[GEMMA] ${spec.name} starting (n_predict=${spec.nPredict}, promptTokens=${promptTokens ?? 'unknown'})`
        );
        const startMs = Date.now();
        let timedOut = false;

        const completionPromise = ctx.completion({
          messages: [{ role: 'user', content: spec.prompt }],
          n_predict: spec.nPredict,
          temperature: 0.2,
        });

        inferenceInFlight = completionPromise.finally(() => {
          inferenceInFlight = null;
        });

        try {
          const timeoutPromise = new Promise<never>((_, reject) => {
            setTimeout(() => {
              timedOut = true;
              reject(
                new Error(
                  `${spec.name} timed out after 60s — native inference is still running in the background.`
                )
              );
            }, 60_000);
          });

          const res = await Promise.race([completionPromise, timeoutPromise]);
          const elapsedMs = Date.now() - startMs;
          const outputTokens = res.tokens_predicted ?? null;
          console.log(
            `[GEMMA] ${spec.name} result:`,
            JSON.stringify({
              elapsedMs,
              text: res.text,
              content: res.content,
              reasoning_content: res.reasoning_content,
              tokens_predicted: res.tokens_predicted,
              tokens_evaluated: res.tokens_evaluated,
              timings: res.timings,
            })
          );
          results.push({
            name: spec.name,
            prompt: spec.prompt,
            nPredict: spec.nPredict,
            promptTokens,
            outputTokens,
            elapsedMs,
            text:
              (res.text ?? res.content ?? '').trim() ||
              (res.reasoning_content ? `[reasoning] ${res.reasoning_content.trim()}` : '(empty)'),
            error: null,
          });
        } catch (err) {
          const elapsedMs = Date.now() - startMs;
          const msg = err instanceof Error ? err.message : String(err);
          console.log(`[GEMMA] ${spec.name} failed in ${elapsedMs}ms: ${msg}`);
          results.push({
            name: spec.name,
            prompt: spec.prompt,
            nPredict: spec.nPredict,
            promptTokens,
            outputTokens: null,
            elapsedMs,
            text: null,
            error: msg,
          });
          if (timedOut) {
            setTestError(
              'A timed-out native inference is still running. Stopping remaining tests to avoid "Context is busy".'
            );
            break;
          }
        }
      }
      setTestElapsedMs(Date.now() - totalStart);
      setTestResult({ tests: results });
    } finally {
      setTestingGemma(false);
    }
  };

  const [ragTestRunning, setRagTestRunning] = useState(false);
  const [ragTestError, setRagTestError] = useState<string | null>(null);
  const [ragTestResult, setRagTestResult] = useState<{
    hitsCount: number;
    chunksCount: number;
    question: string;
    options: string[];
    answer: string;
    elapsedMs: number;
  } | null>(null);

  const handleTestRagMcq = async () => {
    setRagTestError(null);
    setRagTestResult(null);

    const ctx = getLoadedGemmaContext();
    if (!ctx) {
      setRagTestError('Gemma model is not loaded. Tap Load Gemma first.');
      return;
    }
    if (inferenceInFlight) {
      setRagTestError(
        'Previous native inference is still running. Wait for it to finish before testing again.'
      );
      return;
    }

    setRagTestRunning(true);
    const startMs = Date.now();
    try {
      const retriever = getKnowledgeRetriever();
      const stats = retriever.getStats();
      const distStr = Object.entries(stats.difficultyDistribution)
        .map(([k, v]) => `d${k}:${v}`)
        .join(', ');
      const hits = retriever.retrieve({ difficultyMax: 1, limit: 4 });
      const chunks = hits
        .map((h) => retriever.getChunkByEntityId(h.entity.id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c));

      if (hits.length === 0) {
        setRagTestError(
          `RAG retriever returned 0 hits for difficultyMax=1. (Total chunks: ${stats.totalChunks}, distribution: ${distStr})`
        );
        return;
      }

      const genPromise = generateGujaratiQuestionFromContext({
        hits,
        chunks,
        level: 1,
        topicHint: 'beginner Gujarati',
      });
      inferenceInFlight = genPromise.finally(() => {
        inferenceInFlight = null;
      });

      const generated = await genPromise;
      const elapsedMs = Date.now() - startMs;

      if (!generated) {
        setRagTestError(
          `Gemma returned null or invalid JSON (retrieved ${hits.length} hits, ${chunks.length} chunks). Static fallback was NOT used.`
        );
        return;
      }

      setRagTestResult({
        hitsCount: hits.length,
        chunksCount: chunks.length,
        question: generated.question,
        options: generated.options,
        answer: generated.answer,
        elapsedMs,
      });
    } catch (err) {
      setRagTestError(err instanceof Error ? err.message : String(err));
    } finally {
      setRagTestRunning(false);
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
        <Text style={styles.cardTitle}>Offline AI (Gemma 3 1B Instruct (Q4_K_M))</Text>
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
            style={[
              styles.gemmaBtn,
              (testingGemma || ragTestRunning) && styles.gemmaBtnDisabled,
            ]}
            disabled={testingGemma || ragTestRunning}
            onPress={() => {
              void handleTestGemma();
            }}>
            <Text style={styles.gemmaBtnText}>
              {testingGemma ? 'Testing…' : 'Test Gemma'}
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.gemmaBtn,
              (testingGemma || ragTestRunning) && styles.gemmaBtnDisabled,
            ]}
            disabled={testingGemma || ragTestRunning}
            onPress={() => {
              void handleTestRagMcq();
            }}>
            <Text style={styles.gemmaBtnText}>
              {ragTestRunning ? 'Generating…' : 'Test RAG + MCQ'}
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
          <View style={{ gap: Spacing.sm }}>
            {testElapsedMs !== null ? (
              <Text style={styles.avgSkill}>Total time: {testElapsedMs} ms</Text>
            ) : null}
            {testResult.tests.map((t) => (
              <View key={t.name} style={{ gap: 2 }}>
                <Text style={styles.cardTitle}>
                  {t.name} ({t.elapsedMs} ms, max {t.nPredict} tok)
                </Text>
                <Text style={styles.avgSkill}>
                  Prompt tokens: {t.promptTokens ?? '?'} | Output tokens:{' '}
                  {t.outputTokens ?? '?'}
                </Text>
                {t.error ? (
                  <Text style={[styles.avgSkill, { color: Colors.error }]}>
                    Error: {t.error}
                  </Text>
                ) : (
                  <Text style={styles.avgSkill}>Output: {t.text}</Text>
                )}
              </View>
            ))}
          </View>
        ) : null}

        {ragTestRunning ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
            <ActivityIndicator size="small" color={Colors.accent} />
            <Text style={styles.avgSkill}>Retrieving RAG context & generating MCQ…</Text>
          </View>
        ) : null}

        {ragTestError ? (
          <Text style={[styles.avgSkill, { color: Colors.error }]}>{ragTestError}</Text>
        ) : null}

        {ragTestResult ? (
          <View style={{ gap: Spacing.xs }}>
            <Text style={styles.avgSkill}>
              Source: Gemma 3 1B (Live Generation) · {ragTestResult.elapsedMs} ms
            </Text>
            <Text style={styles.avgSkill}>
              Retrieved: {ragTestResult.hitsCount} hits, {ragTestResult.chunksCount} chunks
            </Text>
            <Text style={styles.cardTitle}>{ragTestResult.question}</Text>
            {ragTestResult.options.map((opt, idx) => (
              <Text key={idx} style={styles.avgSkill}>
                {idx + 1}. {opt}
                {opt === ragTestResult.answer ? ' (Answer)' : ''}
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
