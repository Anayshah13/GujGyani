import { usePathname, useRouter, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useEffect } from 'react';

import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';

const TABS: { key: string; label: string; href: Href; isActive: (path: string) => boolean }[] = [
  {
    key: 'learn',
    label: 'Learn',
    href: '/',
    isActive: (path) => path === '/' || path === '/index' || path.endsWith('/(tabs)'),
  },
  {
    key: 'practice',
    label: 'Practice',
    href: '/practice',
    isActive: (path) => path.includes('practice'),
  },
  {
    key: 'speak',
    label: 'Speak',
    href: '/speak',
    isActive: (path) => path.includes('speak'),
  },
  {
    key: 'tutor',
    label: 'Tutor',
    href: '/tutor',
    isActive: (path) => path.includes('tutor'),
  },
];

function TabButton({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const scale = useSharedValue(active ? 1 : 0.98);

  useEffect(() => {
    scale.value = withSpring(active ? 1 : 0.98, { damping: 16, stiffness: 220 });
  }, [active, scale]);

  const anim = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [styles.tabHit, pressed && !active && styles.pressed]}>
      <Animated.View style={[styles.tab, active && styles.tabActive, anim]}>
        <Text style={[styles.label, active && styles.labelActive]}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

export function SegmentNav() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <View style={styles.wrap}>
      <View style={styles.track}>
        {TABS.map((tab) => (
          <TabButton
            key={tab.key}
            label={tab.label}
            active={tab.isActive(pathname)}
            onPress={() => router.replace(tab.href)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  track: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.navTrack,
    borderRadius: Radii.full,
    padding: 4,
    gap: 2,
  },
  tabHit: {
    flex: 1,
  },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.full,
    minHeight: 40,
  },
  tabActive: {
    backgroundColor: Colors.accent,
    ...Shadows.card,
  },
  label: {
    ...Typography.subtitle,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  labelActive: {
    color: Colors.white,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.7,
  },
});
