import { type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Colors, MaxContentWidth, Spacing } from '@/constants/theme';

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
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
  const bottomPad = (tabBarSpacing ? Spacing.xxxl : Spacing.xxl) + Spacing.lg;

  const body = (
    <View
      style={[
        styles.inner,
        padded && styles.padded,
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
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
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
  padded: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
});
