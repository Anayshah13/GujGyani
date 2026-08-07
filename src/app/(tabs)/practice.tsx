import { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';

import { AppHeader } from '@/components/AppHeader';
import { Mascot } from '@/components/Mascot';
import { PracticeCard } from '@/components/PracticeCard';
import { Screen } from '@/components/Screen';
import type { PracticeItem } from '@/constants/mockData';
import { SKILL_LABELS } from '@/data/adaptiveEngine';
import {
  getSkills,
  getWeakestSkill,
  hasCompletedPretest,
  subscribe,
} from '@/data/progressStore';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';

export default function PracticeScreen() {
  const router = useRouter();
  const [, tick] = useState(0);

  useEffect(() => subscribe(() => tick((n) => n + 1)), []);

  const weakest = getWeakestSkill();
  const skills = getSkills();
  const pretestDone = hasCompletedPretest();

  const items = useMemo<PracticeItem[]>(
    () => [
      {
        id: 'weak',
        title: 'Review weak skills',
        description: `Focus on ${SKILL_LABELS[weakest]} (score ${skills[weakest]})`,
        meta: '5 QUESTIONS · ADAPTIVE',
        icon: 'weak',
        accent: Colors.error,
      },
      {
        id: 'revision',
        title: 'Daily revision',
        description: 'Mixed drills from levels you have unlocked',
        meta: '5 QUESTIONS · SPACED MIX',
        icon: 'revision',
        accent: Colors.tealMid,
      },
      {
        id: 'alphabet',
        title: 'Gujarati alphabet',
        description: 'Browse ક ખ ગ ઘ and more',
        meta: 'KAKKO · TAP TO EXPLORE',
        icon: 'alphabet',
        accent: Colors.accentDeep,
      },
      {
        id: 'government',
        title: 'Government jobs',
        description: 'Career prep for nurse, police, and GPSC / IAS',
        meta: '3 TRACKS · 10 QUESTIONS EACH',
        icon: 'government',
        accent: Colors.teal,
      },
    ],
    [weakest, skills]
  );

  const startDrill = (mode: 'weak' | 'revision') => {
    if (!pretestDone) {
      Alert.alert('Take the placement test first', 'Find your level on the Learn tab.');
      return;
    }
    router.push(`/drill?mode=${mode}` as Href);
  };

  return (
    <Screen>
      <AppHeader title="Practice" greeting="Sharpen what you've learned" />

      <View style={styles.banner}>
        <Mascot size="lg" variant="practice" animated={false} style={styles.bannerMascot} />
        <Text style={styles.bannerEyebrow}>TODAY'S FOCUS</Text>
        <Text style={styles.bannerTitle}>Build retention with short drills</Text>
        <Text style={styles.bannerBody}>
          Weak-skill and revision sessions use the same adaptive engine as path lessons.
        </Text>
      </View>

      <View style={styles.list}>
        {items.map((item) => (
          <PracticeCard
            key={item.id}
            item={item}
            onPress={() => {
              if (item.id === 'alphabet') router.push('/alphabet' as Href);
              else if (item.id === 'government') router.push('/government-jobs' as Href);
              else if (item.id === 'weak') startDrill('weak');
              else if (item.id === 'revision') startDrill('revision');
            }}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: Colors.bg2,
    borderRadius: Radii.xxl,
    padding: Spacing.xl,
    gap: Spacing.xs,
    marginBottom: Spacing.xl,
    alignItems: 'center',
  },
  bannerMascot: {
    marginBottom: Spacing.sm,
  },
  bannerEyebrow: {
    ...Typography.label,
    color: Colors.tealMid,
    alignSelf: 'flex-start',
  },
  bannerTitle: {
    ...Typography.subtitle,
    fontSize: 20,
    color: Colors.text,
    alignSelf: 'stretch',
  },
  bannerBody: {
    ...Typography.body,
    marginTop: 2,
    alignSelf: 'stretch',
  },
  list: {
    gap: Spacing.md,
  },
});
