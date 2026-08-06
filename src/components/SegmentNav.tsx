import { usePathname, useRouter, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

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

export function SegmentNav() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <View style={styles.wrap}>
      <View style={styles.track}>
        {TABS.map((tab) => {
          const active = tab.isActive(pathname);
          return (
            <Pressable
              key={tab.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => router.replace(tab.href)}
              style={({ pressed }) => [
                styles.tab,
                active && styles.tabActive,
                pressed && !active && styles.pressed,
              ]}>
              <Text style={[styles.label, active && styles.labelActive]}>{tab.label}</Text>
            </Pressable>
          );
        })}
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
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.full,
    minHeight: 40,
  },
  tabActive: {
    backgroundColor: Colors.white,
    ...Shadows.card,
  },
  label: {
    ...Typography.subtitle,
    fontSize: 14,
    color: Colors.text,
  },
  labelActive: {
    color: Colors.accent,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.7,
  },
});
