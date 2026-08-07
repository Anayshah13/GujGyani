import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Speech from 'expo-speech';
import { SpeakButton } from '@/components/SpeakButton';
import {
  GUJARATI_ALPHABET_ROWS,
  type AlphabetTile,
} from '@/data/gujaratiAlphabet';
import { useLayout } from '@/hooks/useLayout';
import { useTts } from '@/hooks/useTts';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';

export default function AlphabetScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, screenPad, isCompact } = useLayout();
  const { speak, status: ttsStatus, error: ttsError } = useTts();
  const [selected, setSelected] = useState<AlphabetTile | null>(
    GUJARATI_ALPHABET_ROWS[0]?.[0] ?? null
  );

  const tileSize = useMemo(() => {
    const maxInRow = Math.max(...GUJARATI_ALPHABET_ROWS.map((r) => r.length), 5);
    const gaps = (maxInRow - 1) * Spacing.sm;
    const available = width - screenPad * 2 - gaps;
    return Math.max(36, Math.min(48, Math.floor(available / maxInRow)));
  }, [width, screenPad]);

  const handleClose = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/practice');
  }, [router]);

  const speakTile = useCallback((char: string) => {
    Speech.speak(char, {
      language: 'gu-IN',
    });
  }, []);

  const handleSelect = useCallback(
    (tile: AlphabetTile) => {
      setSelected(tile);

      Speech.speak(tile.char, {
        language: 'gu-IN',
      });
    },
    []
  );

  const handleListen = useCallback(() => {
    if (!selected) return;
    speakTile(selected.char);
  }, [selected, speakTile]);

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + Spacing.md,
          paddingBottom: insets.bottom + Spacing.md,
          paddingHorizontal: screenPad,
        },
      ]}>
      <View style={styles.header}>
        <Pressable
          onPress={handleClose}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Close alphabet"
          style={styles.closeHit}>
          <Text style={styles.close}>Close</Text>
        </Pressable>
        <Text style={styles.title}>Gujarati Alphabet</Text>
        <Text style={styles.subtitle}>Kakko · classroom order</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled">
        {selected ? (
          <View style={[styles.detail, isCompact && styles.detailCompact]}>
            <Text style={[styles.detailChar, isCompact && styles.detailCharCompact]}>
              {selected.char}
            </Text>
            <Text style={styles.detailLabel}>{selected.label}</Text>
            <SpeakButton
              onPress={handleListen}
              loading={ttsStatus === 'loading'}
              playing={ttsStatus === 'playing'}
              label="Hear sound"
            />
            {ttsError ? <Text style={styles.ttsError}>{ttsError}</Text> : null}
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
                    onPress={() => handleSelect(tile)}
                    accessibilityRole="button"
                    accessibilityLabel={`${tile.char}, ${tile.label}. Tap to hear.`}
                    style={({ pressed }) => [
                      styles.tile,
                      { width: tileSize, height: tileSize },
                      isSelected && styles.tileSelected,
                      pressed && styles.tilePressed,
                    ]}>
                    <Text
                      style={[
                        styles.tileChar,
                        { fontSize: Math.round(tileSize * 0.45) },
                        isSelected && styles.tileCharSelected,
                      ]}>
                      {tile.char}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>

        
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  header: {
    gap: 2,
    marginBottom: Spacing.md,
  },
  closeHit: {
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
  },
  close: {
    ...Typography.body,
    fontWeight: '700',
    color: Colors.accent,
  },
  title: {
    ...Typography.title,
  },
  subtitle: {
    ...Typography.caption,
  },
  scroll: {
    paddingBottom: Spacing.xl,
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
  detailCompact: {
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  detailChar: {
    fontSize: 64,
    fontWeight: '700',
    color: Colors.burnt,
  },
  detailCharCompact: {
    fontSize: 48,
  },
  detailLabel: {
    ...Typography.subtitle,
    color: Colors.accent,
    textAlign: 'center',
  },
  ttsError: {
    ...Typography.caption,
    color: Colors.error,
    textAlign: 'center',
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
