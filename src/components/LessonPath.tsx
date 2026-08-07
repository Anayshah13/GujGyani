import { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import { LessonNode, type PathAlign } from '@/components/LessonNode';
import type { LevelStatus } from '@/data/progressStore';
import { Colors, Spacing } from '@/constants/theme';

export type PathItem = {
  id: string;
  level: number;
  title: string;
  gujarati: string;
  status: LevelStatus;
  variant?: 'lesson' | 'checkpoint';
  badgeLabel?: string;
  onPress?: () => void;
};

type Props = {
  items: PathItem[];
};

const SEG_H = 10;
const WAVE_AMP = 5;
const WAVE_STEP = 0.42;

function alignForIndex(index: number): PathAlign {
  return index % 2 === 0 ? 'left' : 'right';
}

/** Continuous vertical spine with a soft sine oscillation. */
function PathSpine({ height }: { height: number }) {
  if (height < 8) return null;
  const count = Math.ceil(height / (SEG_H * 0.55));

  return (
    <View style={styles.spine} pointerEvents="none">
      {Array.from({ length: count }, (_, i) => {
        const y = i * SEG_H * 0.55;
        const x = Math.sin(i * WAVE_STEP) * WAVE_AMP;
        return (
          <View
            key={i}
            style={[
              styles.spineSeg,
              {
                top: y,
                transform: [{ translateX: x }],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

/**
 * Alternating left/right stones along one continuous center path line.
 */
export function LessonPath({ items }: Props) {
  const [height, setHeight] = useState(0);

  const onLayout = (e: LayoutChangeEvent) => {
    const next = Math.round(e.nativeEvent.layout.height);
    if (next !== height) setHeight(next);
  };

  return (
    <View style={styles.path} onLayout={onLayout}>
      <PathSpine height={height} />

      {items.map((item, index) => {
        const align = alignForIndex(index);
        const isLast = index === items.length - 1;

        return (
          <View key={item.id} style={[styles.segment, !isLast && styles.segmentGap]}>
            <LessonNode
              level={{
                level: item.level,
                title: item.title,
                gujarati: item.gujarati,
                status: item.status,
              }}
              align={align}
              variant={item.variant ?? 'lesson'}
              badgeLabel={item.badgeLabel}
              onPress={item.onPress}
            />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  path: {
    position: 'relative',
    paddingVertical: Spacing.md,
    minHeight: 80,
  },
  spine: {
    position: 'absolute',
    left: '50%',
    marginLeft: -2,
    top: Spacing.md,
    bottom: Spacing.md,
    width: 4,
  },
  spineSeg: {
    position: 'absolute',
    left: 0,
    width: 4,
    height: SEG_H,
    borderRadius: 2,
    backgroundColor: Colors.pathLine,
  },
  segment: {
    width: '100%',
    zIndex: 1,
  },
  segmentGap: {
    marginBottom: Spacing.xl,
  },
});
