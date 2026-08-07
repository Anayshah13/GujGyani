import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import type { TranslationPair, TranslationQuestion } from '@/data/types';
import { useTts } from '@/hooks/useTts';
import { playCorrect, playIncorrect, playTap } from '@/services/audio/sfx';
import { Colors, Radii, Spacing, TouchTarget, Typography } from '@/constants/theme';

type Props = {
  question: TranslationQuestion;
  revealed: boolean;
  onComplete: (allCorrect: boolean) => void;
};

type Side = 'english' | 'gujarati';

function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 16807 + 7) % 2147483647;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function MatchPairsRenderer({ question, revealed, onComplete }: Props) {
  const { speak, status: ttsStatus, isBusy: ttsBusy } = useTts();
  const seed = useMemo(
    () => question.id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0),
    [question.id]
  );

  const englishList = useMemo(
    () => seededShuffle(question.pairs.map((p) => p.english), seed),
    [question.pairs, seed]
  );
  const gujaratiList = useMemo(
    () => seededShuffle(question.pairs.map((p) => p.gujarati), seed + 17),
    [question.pairs, seed]
  );

  const correctMap = useMemo(() => {
    const map = new Map<string, string>();
    question.pairs.forEach((p: TranslationPair) => map.set(p.english, p.gujarati));
    return map;
  }, [question.pairs]);

  const [selectedEnglish, setSelectedEnglish] = useState<string | null>(null);
  const [selectedGujarati, setSelectedGujarati] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [wrongPair, setWrongPair] = useState<{ en: string; gu: string } | null>(null);
  const completedRef = useRef(false);
  const wrongTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (wrongTimer.current) clearTimeout(wrongTimer.current);
    };
  }, []);

  const tryMatch = useCallback(
    (en: string, gu: string) => {
      if (revealed || matched.has(en)) return;
      const expected = correctMap.get(en);
      if (expected === gu) {
        const next = new Set(matched);
        next.add(en);
        const done = next.size === question.pairs.length;
        // Final pair lets QuizFeedback play the full correct chime
        if (!done) void playCorrect();
        setMatched(next);
        setSelectedEnglish(null);
        setSelectedGujarati(null);
        if (done && !completedRef.current) {
          completedRef.current = true;
          onComplete(true);
        }
      } else {
        void playIncorrect();
        setWrongPair({ en, gu });
        if (wrongTimer.current) clearTimeout(wrongTimer.current);
        wrongTimer.current = setTimeout(() => {
          setWrongPair(null);
          setSelectedEnglish(null);
          setSelectedGujarati(null);
        }, 550);
      }
    },
    [correctMap, matched, onComplete, question.pairs.length, revealed]
  );

  const selectEnglish = useCallback(
    (en: string) => {
      if (revealed || matched.has(en) || wrongPair) return;
      if (selectedGujarati) {
        tryMatch(en, selectedGujarati);
      } else {
        void playTap();
        setSelectedEnglish(en);
      }
    },
    [matched, revealed, selectedGujarati, tryMatch, wrongPair]
  );

  const selectGujarati = useCallback(
    (gu: string) => {
      if (revealed || wrongPair) return;
      const alreadyMatched = [...matched].some((en) => correctMap.get(en) === gu);
      if (alreadyMatched) return;
      if (selectedEnglish) {
        tryMatch(selectedEnglish, gu);
      } else {
        void playTap();
        setSelectedGujarati(gu);
      }
    },
    [correctMap, matched, revealed, selectedEnglish, tryMatch, wrongPair]
  );

  const hearGujarati = useCallback(
    (gu: string) => {
      if (ttsBusy) return;
      void speak(gu, 'gu');
    },
    [speak, ttsBusy]
  );

  return (
    <View style={styles.container}>
      <Text style={styles.prompt}>{question.question}</Text>
      <Text style={styles.hint}>Match the columns · long-press Gujarati to hear</Text>

      <View style={styles.columns}>
        <View style={styles.column}>
          <Text style={styles.columnLabel}>English</Text>
          {englishList.map((en) => {
            const isMatched = matched.has(en);
            const isSelected = selectedEnglish === en;
            const isWrong = wrongPair?.en === en;
            return (
              <Pressable
                key={`en-${en}`}
                disabled={revealed || isMatched}
                onPress={() => selectEnglish(en)}
                style={({ pressed }) => [
                  styles.chip,
                  isMatched && styles.chipMatched,
                  isSelected && styles.chipSelected,
                  isWrong && styles.chipWrong,
                  pressed && !isMatched && styles.chipPressed,
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    isMatched && styles.chipTextMatched,
                    isWrong && styles.chipTextWrong,
                  ]}
                  numberOfLines={2}
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}>
                  {en}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.column}>
          <Text style={styles.columnLabel}>Gujarati</Text>
          {gujaratiList.map((gu) => {
            const isMatched = [...matched].some((en) => correctMap.get(en) === gu);
            const isSelected = selectedGujarati === gu;
            const isWrong = wrongPair?.gu === gu;
            return (
              <Pressable
                key={`gu-${gu}`}
                disabled={revealed || isMatched}
                onPress={() => selectGujarati(gu)}
                onLongPress={() => hearGujarati(gu)}
                delayLongPress={280}
                style={({ pressed }) => [
                  styles.chip,
                  styles.chipGu,
                  isMatched && styles.chipMatched,
                  isSelected && styles.chipSelected,
                  isWrong && styles.chipWrong,
                  pressed && !isMatched && styles.chipPressed,
                ]}>
                <Text
                  style={[
                    styles.chipTextGu,
                    isMatched && styles.chipTextMatched,
                    isWrong && styles.chipTextWrong,
                  ]}
                  numberOfLines={2}
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}>
                  {gu}
                </Text>
                <Icon
                  ios="speaker.wave.2"
                  android="volume-up"
                  size={14}
                  color={ttsStatus === 'playing' ? Colors.accent : Colors.muted}
                />
              </Pressable>
            );
          })}
        </View>
      </View>

      <Text style={styles.progress}>
        {matched.size} / {question.pairs.length} matched
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.lg,
  },
  prompt: {
    ...Typography.subtitle,
    fontSize: 18,
    lineHeight: 26,
  },
  hint: {
    ...Typography.caption,
  },
  columns: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  column: {
    flex: 1,
    gap: Spacing.sm,
  },
  columnLabel: {
    ...Typography.label,
    marginBottom: Spacing.xs,
  },
  chip: {
    minHeight: TouchTarget,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: Radii.lg,
    backgroundColor: Colors.card,
    borderWidth: 2,
    borderColor: Colors.border,
    justifyContent: 'center',
  },
  chipGu: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  chipSelected: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accentSoft,
  },
  chipMatched: {
    borderColor: Colors.success,
    backgroundColor: Colors.successSoft,
    opacity: 0.85,
  },
  chipWrong: {
    borderColor: Colors.error,
    backgroundColor: Colors.errorSoft,
  },
  chipPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  chipText: {
    ...Typography.body,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
  },
  chipTextGu: {
    ...Typography.gujarati,
    fontSize: 16,
    textAlign: 'center',
    flex: 1,
  },
  chipTextMatched: {
    color: Colors.success,
  },
  chipTextWrong: {
    color: Colors.error,
  },
  progress: {
    ...Typography.caption,
    textAlign: 'center',
  },
});
