import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { Icon } from '@/components/Icon';
import { Colors, Radii, Spacing, TouchTarget, Typography } from '@/constants/theme';

type QuizProgressProps = {
  current: number;
  total: number;
  hearts?: number;
  onClose: () => void;
};

function QuizProgressInner({ current, total, hearts, onClose }: QuizProgressProps) {
  const progress = total > 0 ? (current / total) * 100 : 0;

  const animatedWidth = useAnimatedStyle(() => ({
    width: withTiming(`${progress}%`, { duration: 300 }),
  }));

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close quiz"
        hitSlop={12}
        onPress={onClose}
        style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}>
        <Icon ios="xmark" android="close" size={20} color={Colors.muted} />
      </Pressable>

      <View style={styles.barOuter}>
        <Animated.View style={[styles.barFill, animatedWidth]} />
      </View>

      {typeof hearts === 'number' ? (
        <View style={styles.hearts}>
          <Icon ios="heart.fill" android="favorite" size={16} color={Colors.heart} />
          <Text style={styles.count}>{hearts}</Text>
        </View>
      ) : (
        <Text style={styles.count}>
          {current}/{total}
        </Text>
      )}
    </View>
  );
}

export const QuizProgress = memo(QuizProgressInner);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  closeBtn: {
    width: TouchTarget,
    height: TouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  barOuter: {
    flex: 1,
    height: 10,
    borderRadius: Radii.full,
    backgroundColor: Colors.bg2,
    overflow: 'hidden',
  },
  barFill: {
    height: 10,
    borderRadius: Radii.full,
    backgroundColor: Colors.accent,
  },
  hearts: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minWidth: 36,
  },
  count: {
    ...Typography.caption,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    minWidth: 20,
    textAlign: 'right',
  },
});
