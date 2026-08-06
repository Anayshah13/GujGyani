import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Mascot } from '@/components/Mascot';
import { StatPill } from '@/components/StatPill';
import { Colors, Spacing, TouchTarget, Typography } from '@/constants/theme';

type AppHeaderProps = {
  greeting?: string;
  title?: string;
  showBrand?: boolean;
  showStats?: boolean;
  streak?: number;
  xp?: number;
  showProfile?: boolean;
};

export function AppHeader({
  greeting,
  title,
  showBrand = true,
  showStats = false,
  streak = 0,
  xp = 0,
  showProfile = true,
}: AppHeaderProps) {
  const router = useRouter();

  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <View style={styles.brandBlock}>
          {showBrand ? (
            <View style={styles.brandRow}>
              <Mascot size="sm" />
              <Text style={styles.brand}>GujGyani</Text>
            </View>
          ) : null}
          {greeting ? <Text style={styles.greeting}>{greeting}</Text> : null}
          {title ? <Text style={styles.title}>{title}</Text> : null}
        </View>

        {showProfile ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            hitSlop={8}
            onPress={() => router.push('/profile')}
            style={({ pressed }) => [styles.avatarBtn, pressed && styles.pressed]}>
            <View style={styles.avatar}>
              <Text style={styles.avatarLetter}>A</Text>
            </View>
          </Pressable>
        ) : null}
      </View>

      {showStats ? (
        <View style={styles.stats}>
          <StatPill icon="🔥" label="Streak" value={`${streak} days`} tone="gold" />
          <StatPill icon="⚡" label="XP" value={xp} tone="accent" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  brandBlock: {
    flex: 1,
    gap: 4,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  brand: {
    ...Typography.title,
    color: Colors.accent,
    fontSize: 20,
  },
  greeting: {
    ...Typography.body,
    marginTop: Spacing.xs,
  },
  title: {
    ...Typography.hero,
    fontSize: 26,
  },
  avatarBtn: {
    minWidth: TouchTarget,
    minHeight: TouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.gold,
  },
  avatarLetter: {
    color: Colors.white,
    fontWeight: '800',
    fontSize: 18,
  },
  pressed: {
    opacity: 0.85,
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
});
