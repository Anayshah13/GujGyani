import { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';

import { AppHeader } from '@/components/AppHeader';
import { PracticeCard } from '@/components/PracticeCard';
import { Screen } from '@/components/Screen';
import type { PracticeItem } from '@/constants/mockData';
import { SKILL_LABELS } from '@/data/adaptiveEngine';
import {
  getSkills,
  getWeakestSkill,
  hasCompletedPretest,
  hasHearts,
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
        accent: Colors.accentMid,
      },
      {
        id: 'alphabet',
        title: 'Gujarati alphabet',
        description: 'Browse ક ખ ગ ઘ and more',
        meta: 'KAKKO · TAP TO EXPLORE',
        icon: 'alphabet',
        accent: Colors.kesarDeep,
      },
    ],
    [weakest, skills]
  );

  const startDrill = (mode: 'weak' | 'revision') => {
    if (!pretestDone) {
      Alert.alert('Take the placement test first', 'Find your level on the Learn tab.');
      return;
    }
    if (!hasHearts()) {
      Alert.alert('Out of hearts', 'Hearts refill tomorrow, or refill with gems from a lesson.');
      return;
    }
    router.push(`/drill?mode=${mode}` as Href);
  };

  return (
    <Screen>
      <AppHeader title="Practice" greeting="Sharpen what you've learned" />

      <View style={styles.banner}>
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
  },
  bannerEyebrow: {
    ...Typography.label,
    color: Colors.kesarDeep,
  },
  bannerTitle: {
    ...Typography.subtitle,
    fontSize: 20,
    color: Colors.text,
  },
  bannerBody: {
    ...Typography.body,
    marginTop: 2,
  },
  list: {
    gap: Spacing.md,
  },
});
