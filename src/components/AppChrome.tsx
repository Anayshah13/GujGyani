import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandBar } from '@/components/BrandBar';
import { SegmentNav } from '@/components/SegmentNav';
import { Colors } from '@/constants/theme';

/** Persistent top chrome: brand + stats + Learn/Practice/Speak/Tutor pill nav. */
export function AppChrome() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { paddingTop: insets.top, backgroundColor: Colors.bg }]}>
      <BrandBar />
      <SegmentNav />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
});
