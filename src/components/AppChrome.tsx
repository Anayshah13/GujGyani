import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandBar } from '@/components/BrandBar';
import { Colors } from '@/constants/theme';

/** Persistent top chrome: brand + live streak/gems/hearts. Tabs live at the bottom. */
export function AppChrome() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { paddingTop: insets.top }]}>
      <View style={styles.accentRail} />
      <BrandBar />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: Colors.bgSoft,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  accentRail: {
    height: 3,
    backgroundColor: Colors.kesar,
  },
});
