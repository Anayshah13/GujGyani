import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';

import { Mascot } from '@/components/Mascot';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressBar } from '@/components/ProgressBar';
import { SKILL_LABELS, type SkillKey, type SkillScores } from '@/data/adaptiveEngine';
import { getLevelMeta } from '@/data/course';
import type { LevelCompletionResult } from '@/data/progressStore';
import type { LevelSessionState } from '@/data/quizEngine';
import { playComplete, playLevelUp } from '@/services/audio/sfx';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';

type Props = {
  session: LevelSessionState;
  completion: LevelCompletionResult;
  onContinue: () => void;
  insets: EdgeInsets;
};

const SKILL_ORDER: SkillKey[] = [
  'theory',
  'pronunciation',
  'sentence',
  'translation',
  'blanks',
];

function skillDelta(before: SkillScores, after: SkillScores, key: SkillKey) {
  return after[key] - before[key];
}

export function LessonCompleteView({ session, completion, onContinue, insets }: Props) {
  const total = session.answers.length;
  const meta = getLevelMeta(completion.previousLevel);
  const nextMeta = getLevelMeta(completion.nextLevel);
  const changedSkills = SKILL_ORDER.filter(
    (k) => skillDelta(completion.skillsBefore, completion.skillsAfter, k) !== 0
  );
  const isPractice = completion.isPractice;

  useEffect(() => {
    void (completion.leveledUp ? playLevelUp() : playComplete());
  }, [completion.leveledUp]);

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + Spacing.xxl, paddingBottom: insets.bottom + Spacing.xl },
      ]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Mascot size="hero" variant="complete" />

        <Text style={styles.eyebrow}>
          {isPractice
            ? 'Practice Complete'
            : completion.leveledUp
              ? 'Level Complete'
              : 'Session Complete'}
        </Text>
        <Text style={styles.title}>
          {isPractice
            ? session.practiceMode === 'weak'
              ? 'Weak skill drill'
              : 'Daily revision'
            : `Level ${completion.previousLevel}${meta ? ` — ${meta.title}` : ''}`}
        </Text>

        <View style={styles.xpBadge}>
          <Text style={styles.xpValue}>+{completion.xpEarned}</Text>
          <Text style={styles.xpLabel}>XP earned</Text>
          {completion.gemsEarned > 0 ? (
            <Text style={styles.gemsLabel}>+{completion.gemsEarned} gems</Text>
          ) : null}
        </View>

        <View style={styles.dailyCard}>
          <Text style={styles.dailyLabel}>Today's goal</Text>
          <ProgressBar
            progress={completion.dailyGoal.progress}
            showPercent
            label={`${completion.dailyGoal.count} / ${completion.dailyGoal.target} questions`}
          />
          {completion.dailyGoal.done ? (
            <Text style={styles.dailyDone}>Daily goal complete — streak protected</Text>
          ) : null}
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {session.correctCount}/{total}
            </Text>
            <Text style={styles.statLabel}>Correct</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{completion.sessionScore}</Text>
            <Text style={styles.statLabel}>Session score</Text>
          </View>
        </View>

        {changedSkills.length > 0 ? (
          <View style={styles.skillsCard}>
            <Text style={styles.skillsTitle}>Skill changes</Text>
            {changedSkills.map((key) => {
              const before = completion.skillsBefore[key];
              const after = completion.skillsAfter[key];
              const delta = after - before;
              return (
                <View key={key} style={styles.skillRow}>
                  <Text style={styles.skillName}>{SKILL_LABELS[key]}</Text>
                  <Text style={styles.skillChange}>
                    {before} → {after}{' '}
                    <Text style={delta > 0 ? styles.deltaUp : styles.deltaDown}>
                      ({delta > 0 ? '+' : ''}
                      {delta})
                    </Text>
                  </Text>
                </View>
              );
            })}
          </View>
        ) : null}

        {!isPractice && completion.leveledUp ? (
          <View style={styles.nextCard}>
            <Text style={styles.nextLabel}>Next</Text>
            <Text style={styles.nextTitle}>
              Level {completion.nextLevel}
              {nextMeta ? ` — ${nextMeta.title}` : ''}
            </Text>
          </View>
        ) : !isPractice ? (
          <Text style={styles.retryHint}>
            Keep practicing this level to raise your score and skills.
          </Text>
        ) : null}
      </ScrollView>

      <PrimaryButton
        label={
          isPractice
            ? 'Back to Practice'
            : completion.leveledUp
              ? 'Continue'
              : 'Back to path'
        }
        onPress={onContinue}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
    paddingHorizontal: Spacing.xxl,
  },
  scroll: {
    alignItems: 'center',
    gap: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  eyebrow: {
    ...Typography.label,
    color: Colors.accent,
  },
  title: {
    ...Typography.hero,
    color: Colors.burnt,
    textAlign: 'center',
    fontSize: 24,
  },
  xpBadge: {
    backgroundColor: Colors.accentSoft,
    borderRadius: Radii.xxl,
    paddingHorizontal: Spacing.xxxl,
    paddingVertical: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.xs,
    borderWidth: 2,
    borderColor: Colors.accent,
  },
  xpValue: {
    fontSize: 36,
    fontWeight: '800',
    color: Colors.accent,
    letterSpacing: -1,
  },
  xpLabel: {
    ...Typography.label,
    color: Colors.burnt,
  },
  gemsLabel: {
    ...Typography.caption,
    color: Colors.gem,
    fontWeight: '700',
  },
  dailyCard: {
    width: '100%',
    backgroundColor: Colors.card,
    borderRadius: Radii.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  dailyLabel: {
    ...Typography.label,
  },
  dailyDone: {
    ...Typography.caption,
    color: Colors.success,
    fontWeight: '700',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: Spacing.lg,
    width: '100%',
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: {
    ...Typography.title,
    fontSize: 24,
  },
  statLabel: {
    ...Typography.caption,
  },
  skillsCard: {
    width: '100%',
    backgroundColor: Colors.card,
    borderRadius: Radii.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  skillsTitle: {
    ...Typography.label,
    marginBottom: Spacing.xs,
  },
  skillRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skillName: {
    ...Typography.body,
    fontWeight: '700',
    color: Colors.text,
  },
  skillChange: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  deltaUp: {
    color: Colors.success,
    fontWeight: '700',
  },
  deltaDown: {
    color: Colors.error,
    fontWeight: '700',
  },
  nextCard: {
    width: '100%',
    backgroundColor: Colors.bg2,
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  nextLabel: {
    ...Typography.label,
  },
  nextTitle: {
    ...Typography.subtitle,
    color: Colors.burnt,
  },
  retryHint: {
    ...Typography.body,
    textAlign: 'center',
  },
});
