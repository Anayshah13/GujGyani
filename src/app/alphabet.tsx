import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Speech from 'expo-speech';
import Animated, { FadeIn, FadeInDown, FadeInUp, ZoomIn } from 'react-native-reanimated';

import { Icon } from '@/components/Icon';
import { SpeakButton } from '@/components/SpeakButton';
import {
  GUJARATI_ALPHABET_ROWS,
  type AlphabetTile,
} from '@/data/gujaratiAlphabet';
import { useLayout } from '@/hooks/useLayout';
import { Colors, Fonts, Radii, Shadows, Spacing, TouchTarget, Typography } from '@/constants/theme';

const ALPHABET_HERO = require('../../assets/images/3.png');

const TILE_TINTS = [
  Colors.kesarSoft,
  Colors.tealSoft,
  Colors.accentSoft,
  Colors.successSoft,
] as const;

export default function AlphabetScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, screenPad, isCompact } = useLayout();
  const [selected, setSelected] = useState<AlphabetTile | null>(
    GUJARATI_ALPHABET_ROWS[0]?.[0] ?? null
  );
  const [playing, setPlaying] = useState(false);

  const tileSize = useMemo(() => {
    const maxInRow = Math.max(...GUJARATI_ALPHABET_ROWS.map((r) => r.length), 5);
    const gaps = (maxInRow - 1) * Spacing.sm;
    const available = width - screenPad * 2 - gaps;
    return Math.max(40, Math.min(52, Math.floor(available / maxInRow)));
  }, [width, screenPad]);

  const handleClose = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/practice');
  }, [router]);

  const speakTile = useCallback((char: string) => {
    setPlaying(true);
    Speech.stop();
    Speech.speak(char, {
      language: 'gu-IN',
      onDone: () => setPlaying(false),
      onStopped: () => setPlaying(false),
      onError: () => setPlaying(false),
    });
  }, []);

  const handleSelect = useCallback(
    (tile: AlphabetTile) => {
      setSelected(tile);
      speakTile(tile.char);
    },
    [speakTile]
  );

  const handleListen = useCallback(() => {
    if (!selected) return;
    speakTile(selected.char);
  }, [selected, speakTile]);

  const heroHeight = isCompact ? 132 : 168;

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
      <Animated.View entering={FadeInDown.duration(360)} style={styles.header}>
        <Pressable
          onPress={handleClose}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Close alphabet"
          style={styles.closeHit}>
          <Icon ios="chevron.left" android="arrow_back" size={18} color={Colors.accent} />
          <Text style={styles.close}>Back</Text>
        </Pressable>
        <Text style={styles.title}>Letter sounds</Text>
        <Text style={styles.subtitle}>Tap a letter · hear the sound</Text>
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled">
        <Animated.View
          entering={FadeInUp.delay(60).duration(420)}
          style={[styles.heroCard, isCompact && styles.heroCardCompact]}>
          <View style={styles.heroCopy}>
            <Text style={styles.heroEyebrow}>KAKKO</Text>
            <Text style={[styles.heroTitle, isCompact && styles.heroTitleCompact]}>
              Learn each letter by ear
            </Text>
            <Text style={styles.heroBody}>
              Pick any letter below. Gyani and the flamingo will help you hear it clearly.
            </Text>
          </View>
          <Image
            source={ALPHABET_HERO}
            style={{ width: isCompact ? 118 : 148, height: heroHeight }}
            contentFit="contain"
            transition={200}
          />
        </Animated.View>

        {selected ? (
          <Animated.View
            key={selected.char}
            entering={ZoomIn.duration(280)}
            style={[styles.soundStage, isCompact && styles.soundStageCompact]}>
            <View style={styles.stageGlow} />
            <Text style={styles.stageHint}>NOW SOUNDING</Text>
            <Text style={[styles.detailChar, isCompact && styles.detailCharCompact]}>
              {selected.char}
            </Text>
            <Text style={styles.detailLabel}>{selected.label}</Text>
            <SpeakButton
              onPress={handleListen}
              playing={playing}
              label={playing ? 'Playing…' : 'Hear sound'}
              style={styles.hearBtn}
            />
          </Animated.View>
        ) : null}

        <Animated.View entering={FadeIn.delay(140).duration(400)} style={styles.board}>
          <View style={styles.boardHeader}>
            <Text style={styles.boardTitle}>Alphabet board</Text>
            <Text style={styles.boardMeta}>Classroom order</Text>
          </View>

          <View style={styles.rows}>
            {GUJARATI_ALPHABET_ROWS.map((row, rowIdx) => (
              <View key={`row-${rowIdx}`} style={styles.row}>
                {row.map((tile, tileIdx) => {
                  const isSelected = selected?.char === tile.char;
                  const tint = TILE_TINTS[(rowIdx + tileIdx) % TILE_TINTS.length];
                  return (
                    <Pressable
                      key={tile.char}
                      onPress={() => handleSelect(tile)}
                      accessibilityRole="button"
                      accessibilityLabel={`${tile.char}, ${tile.label}. Tap to hear.`}
                      style={({ pressed }) => [
                        styles.tile,
                        { width: tileSize, height: tileSize, backgroundColor: tint },
                        isSelected && styles.tileSelected,
                        pressed && styles.tilePressed,
                      ]}>
                      <Text
                        style={[
                          styles.tileChar,
                          { fontSize: Math.round(tileSize * 0.46) },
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
        </Animated.View>

        <Text style={styles.footnote}>
          Sounds use your device voice · tap again to replay
        </Text>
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
    minHeight: TouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  close: {
    fontFamily: Fonts.bodySemi,
    fontSize: 15,
    color: Colors.accent,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 26,
    letterSpacing: -0.4,
    color: Colors.accentDeep,
  },
  subtitle: {
    ...Typography.caption,
  },
  scroll: {
    paddingBottom: Spacing.xxl,
    gap: Spacing.lg,
  },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: Radii.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.lg,
    paddingLeft: Spacing.xl,
    paddingRight: Spacing.md,
    overflow: 'hidden',
    ...Shadows.card,
  },
  heroCardCompact: {
    paddingVertical: Spacing.md,
    paddingLeft: Spacing.lg,
  },
  heroCopy: {
    flex: 1,
    gap: Spacing.xs,
    minWidth: 0,
  },
  heroEyebrow: {
    ...Typography.label,
    color: Colors.tealMid,
  },
  heroTitle: {
    fontFamily: Fonts.display,
    fontSize: 20,
    letterSpacing: -0.3,
    color: Colors.tealDeep,
    lineHeight: 26,
  },
  heroTitleCompact: {
    fontSize: 17,
    lineHeight: 22,
  },
  heroBody: {
    ...Typography.caption,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  soundStage: {
    position: 'relative',
    backgroundColor: Colors.card,
    borderRadius: Radii.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
    overflow: 'hidden',
    ...Shadows.soft,
  },
  soundStageCompact: {
    paddingVertical: Spacing.xl,
  },
  stageGlow: {
    position: 'absolute',
    top: -40,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: Colors.kesarSoft,
    opacity: 0.7,
  },
  stageHint: {
    ...Typography.label,
    color: Colors.accent,
    zIndex: 1,
  },
  detailChar: {
    fontFamily: Fonts.display,
    fontSize: 72,
    color: Colors.burnt,
    zIndex: 1,
    lineHeight: 84,
  },
  detailCharCompact: {
    fontSize: 56,
    lineHeight: 66,
  },
  detailLabel: {
    fontFamily: Fonts.title,
    color: Colors.teal,
    textAlign: 'center',
    fontSize: 22,
    zIndex: 1,
  },
  hearBtn: {
    marginTop: Spacing.sm,
    zIndex: 1,
  },
  board: {
    backgroundColor: Colors.bgSoft,
    borderRadius: Radii.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  boardHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  boardTitle: {
    fontFamily: Fonts.title,
    fontSize: 16,
    color: Colors.text,
  },
  boardMeta: {
    ...Typography.caption,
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
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileSelected: {
    borderColor: Colors.accentDeep,
    borderWidth: 2.5,
    backgroundColor: Colors.accentSoft,
    transform: [{ scale: 1.06 }],
    ...Shadows.soft,
  },
  tilePressed: {
    opacity: 0.88,
  },
  tileChar: {
    fontFamily: Fonts.title,
    color: Colors.text,
  },
  tileCharSelected: {
    color: Colors.burnt,
  },
  footnote: {
    ...Typography.caption,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
});
