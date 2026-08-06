import { StyleSheet, Text, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';

import { AppHeader } from '@/components/AppHeader';
import { PracticeCard } from '@/components/PracticeCard';
import { Screen } from '@/components/Screen';
import { PRACTICE_ITEMS } from '@/constants/mockData';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';

export default function PracticeScreen() {
  const router = useRouter();

  return (
    <Screen>
      <AppHeader title="Practice" greeting="Sharpen what you've learned" />

      <View style={styles.banner}>
        <Text style={styles.bannerEyebrow}>Today's focus</Text>
        <Text style={styles.bannerTitle}>Build retention with short drills</Text>
        <Text style={styles.bannerBody}>
          Weak skills and spaced revision keep Gujarati sticky — pick a card to start.
        </Text>
      </View>

      <View style={styles.list}>
        {PRACTICE_ITEMS.map((item) => (
          <PracticeCard
            key={item.id}
            item={item}
            onPress={
              item.id === 'alphabet'
                ? () => router.push('/alphabet' as Href)
                : undefined
            }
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
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    gap: Spacing.xs,
    marginBottom: Spacing.xl,
  },
  bannerEyebrow: {
    ...Typography.label,
    color: Colors.accent,
  },
  bannerTitle: {
    ...Typography.subtitle,
    fontSize: 18,
  },
  bannerBody: {
    ...Typography.body,
  },
  list: {
    gap: Spacing.md,
  },
});
