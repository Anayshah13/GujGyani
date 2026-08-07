import { type ReactNode } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLayout } from '@/hooks/useLayout';
import { Colors, MaxContentWidth, Spacing } from '@/constants/theme';

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  /** Extra bottom space when a tab bar is visible (default true). */
  tabBarSpacing?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
};

export function Screen({
  children,
  scroll = true,
  padded = true,
  tabBarSpacing = true,
  contentStyle,
  style,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const { contentPad } = useLayout();

  // Tab scenes are already laid out above the tab bar; only add breathing room.
  // Non-tab screens (profile, etc.) need the home-indicator inset.
  const bottomPad = tabBarSpacing
    ? Spacing.xl
    : Math.max(insets.bottom, Spacing.md) + Spacing.lg;

  const body = (
    <View
      style={[
        styles.inner,
        padded && { paddingHorizontal: contentPad, paddingTop: Spacing.md },
        { paddingBottom: bottomPad },
        contentStyle,
      ]}>
      {children}
    </View>
  );

  return (
    <View style={[styles.safe, style]}>
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          bounces>
          {body}
        </ScrollView>
      ) : (
        body
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    flexGrow: 1,
  },
});
