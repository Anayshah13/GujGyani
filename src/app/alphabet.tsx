import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  GUJARATI_ALPHABET_ROWS,
  type AlphabetTile,
} from '@/data/gujaratiAlphabet';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';

export default function AlphabetScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<AlphabetTile | null>(
    GUJARATI_ALPHABET_ROWS[0]?.[0] ?? null
  );

  const handleClose = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/practice');
  }, [router]);

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + Spacing.md, paddingBottom: insets.bottom + Spacing.lg },
      ]}>
      <View style={styles.header}>
        <Pressable onPress={handleClose} hitSlop={12}>
          <Text style={styles.close}>Close</Text>
        </Pressable>
        <Text style={styles.title}>Gujarati Alphabet</Text>
        <Text style={styles.subtitle}>Kakko · classroom order</Text>
      </View>

      {selected ? (
        <View style={styles.detail}>
          <Text style={styles.detailChar}>{selected.char}</Text>
          <Text style={styles.detailLabel}>{selected.label}</Text>
        </View>
      ) : null}

      <View style={styles.rows}>
        {GUJARATI_ALPHABET_ROWS.map((row, rowIdx) => (
          <View key={`row-${rowIdx}`} style={styles.row}>
            {row.map((tile) => {
              const isSelected = selected?.char === tile.char;
              return (
                <Pressable
                  key={tile.char}
                  onPress={() => setSelected(tile)}
                  style={({ pressed }) => [
                    styles.tile,
                    isSelected && styles.tileSelected,
                    pressed && styles.tilePressed,
                  ]}>
                  <Text style={[styles.tileChar, isSelected && styles.tileCharSelected]}>
                    {tile.char}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <Text style={styles.footnote}>
        Data from the original GujGyani alphabet set. Listen / TTS coming later.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
    paddingHorizontal: Spacing.xl,
  },
  header: {
    gap: 2,
    marginBottom: Spacing.lg,
  },
  close: {
    ...Typography.body,
    fontWeight: '700',
    color: Colors.accent,
    marginBottom: Spacing.sm,
  },
  title: {
    ...Typography.title,
  },
  subtitle: {
    ...Typography.caption,
  },
  detail: {
    backgroundColor: Colors.card,
    borderRadius: Radii.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xxl,
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
    ...Shadows.card,
  },
  detailChar: {
    fontSize: 64,
    fontWeight: '700',
    color: Colors.burnt,
  },
  detailLabel: {
    ...Typography.subtitle,
    color: Colors.accent,
  },
  rows: {
    gap: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  tile: {
    width: 44,
    height: 44,
    borderRadius: Radii.md,
    backgroundColor: Colors.card,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileSelected: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accentSoft,
  },
  tilePressed: {
    opacity: 0.9,
  },
  tileChar: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  tileCharSelected: {
    color: Colors.burnt,
  },
  footnote: {
    ...Typography.caption,
    marginTop: Spacing.xxl,
    textAlign: 'center',
  },
});
