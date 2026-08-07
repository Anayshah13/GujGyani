import { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import {
  GOVERNMENT_TRACKS,
  type GovernmentTrack,
} from '@/data/governmentJobs';
import { Colors, Fonts, Radii, Shadows, Spacing, Typography } from '@/constants/theme';

export default function GovernmentJobsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleClose = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/practice');
  }, [router]);

  const openTrack = useCallback(
    (track: GovernmentTrack) => {
      router.push(`/drill?mode=career&track=${track.id}` as Href);
    },
    [router]
  );

  return (
    <Screen>
      <View style={[styles.top, { paddingTop: Math.max(insets.top - 8, 0) }]}>
        <Pressable
          onPress={handleClose}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Back to practice"
          style={styles.backHit}>
          <Icon ios="chevron.left" android="arrow_back" size={18} color={Colors.accent} />
          <Text style={styles.back}>Back</Text>
        </Pressable>
      </View>

      <Animated.View entering={FadeInDown.duration(320)} style={styles.hero}>
        <Text style={styles.eyebrow}>CAREER PREP</Text>
        <Text style={styles.title}>Government jobs</Text>
        <Text style={styles.body}>
          Workplace Gujarati for public-service paths — pick a track and drill 10 sample
          questions.
        </Text>
      </Animated.View>

      <View style={styles.list}>
        {GOVERNMENT_TRACKS.map((track, index) => (
          <Animated.View
            key={track.id}
            entering={FadeInDown.delay(80 + index * 60).duration(320)}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Start ${track.title} practice`}
              onPress={() => openTrack(track)}
              style={styles.card}>
              <View style={[styles.iconWrap, { backgroundColor: `${track.accent}22` }]}>
                <Icon
                  ios={track.icon.ios}
                  android={track.icon.android}
                  size={22}
                  color={track.accent}
                />
              </View>
              <View style={styles.content}>
                <Text style={styles.cardTitle}>{track.title}</Text>
                <Text style={styles.cardSubtitle}>{track.subtitle}</Text>
                <Text style={styles.cardDesc}>{track.description}</Text>
                <Text style={styles.meta}>{track.meta}</Text>
              </View>
              <Icon ios="chevron.right" android="chevron_right" size={18} color={Colors.muted} />
            </Pressable>
          </Animated.View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: {
    marginBottom: Spacing.sm,
  },
  backHit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    paddingVertical: Spacing.xs,
  },
  back: {
    fontFamily: Fonts.bodySemi,
    fontSize: 15,
    color: Colors.accent,
  },
  hero: {
    backgroundColor: Colors.bg2,
    borderRadius: Radii.xxl,
    padding: Spacing.xl,
    gap: Spacing.xs,
    marginBottom: Spacing.xl,
  },
  eyebrow: {
    ...Typography.label,
    color: Colors.tealMid,
  },
  title: {
    ...Typography.title,
    fontSize: 26,
    color: Colors.text,
  },
  body: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  list: {
    gap: Spacing.md,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: Radii.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    ...Shadows.card,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    ...Typography.subtitle,
    fontSize: 17,
  },
  cardSubtitle: {
    ...Typography.caption,
    color: Colors.tealMid,
    fontWeight: '700',
  },
  cardDesc: {
    ...Typography.body,
    color: Colors.textSecondary,
  },
  meta: {
    ...Typography.caption,
    marginTop: 4,
    fontWeight: '700',
    color: Colors.text,
    letterSpacing: 0.4,
  },
});
