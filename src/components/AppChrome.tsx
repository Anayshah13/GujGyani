import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandBar } from '@/components/BrandBar';
import { Colors } from '@/constants/theme';

/** Persistent top chrome: brand + live streak/gems/hearts. Tabs live at the bottom. */
export function AppChrome() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { paddingTop: insets.top, backgroundColor: Colors.bg }]}>
      <BrandBar />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
});
