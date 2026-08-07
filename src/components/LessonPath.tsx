import { StyleSheet, View } from 'react-native';

import { LessonNode, type PathAlign } from '@/components/LessonNode';
import type { LevelStatus } from '@/data/progressStore';
import { Colors, Radii, Spacing } from '@/constants/theme';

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

function alignForIndex(index: number): PathAlign {
  return index % 2 === 0 ? 'left' : 'right';
}

function PathConnector({ from, to }: { from: PathAlign; to: PathAlign }) {
  const slash = from === 'left' && to === 'right';
  const backslash = from === 'right' && to === 'left';

  return (
    <View style={styles.connectorSlot}>
      <View
        style={[
          styles.diagonal,
          slash && styles.slash,
          backslash && styles.backslash,
          from === to && from === 'left' && styles.straightLeft,
          from === to && from === 'right' && styles.straightRight,
        ]}
      />
      <View
        style={[
          styles.bead,
          slash && styles.beadMid,
          backslash && styles.beadMid,
          from === to && from === 'left' && styles.beadLeft,
          from === to && from === 'right' && styles.beadRight,
        ]}
      />
    </View>
  );
}

/**
 * Left ↔ right zigzag path — stones sit on the edges, never centered.
 */
export function LessonPath({ items }: Props) {
  return (
    <View style={styles.path}>
      {items.map((item, index) => {
        const align = alignForIndex(index);
        const nextAlign = index < items.length - 1 ? alignForIndex(index + 1) : align;
        const isLast = index === items.length - 1;

        return (
          <View key={item.id} style={styles.segment}>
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
              isLast={isLast}
              onPress={item.onPress}
            />
            {!isLast ? <PathConnector from={align} to={nextAlign} /> : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  path: {
    position: 'relative',
    paddingVertical: Spacing.sm,
    minHeight: 80,
  },
  segment: {
    width: '100%',
  },
  connectorSlot: {
    height: 36,
    marginVertical: 0,
    justifyContent: 'center',
  },
  diagonal: {
    position: 'absolute',
    width: 4,
    height: 42,
    borderRadius: Radii.sm,
    backgroundColor: Colors.pathLine,
    alignSelf: 'center',
    left: '50%',
    marginLeft: -2,
  },
  slash: {
    transform: [{ rotate: '32deg' }, { translateX: 4 }],
  },
  backslash: {
    transform: [{ rotate: '-32deg' }, { translateX: -4 }],
  },
  straightLeft: {
    left: '18%',
    marginLeft: 0,
    height: 28,
    transform: [],
  },
  straightRight: {
    left: 'auto',
    right: '18%',
    marginLeft: 0,
    height: 28,
    transform: [],
  },
  bead: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.kesar,
    borderWidth: 2,
    borderColor: Colors.white,
    top: '50%',
    marginTop: -5,
  },
  beadMid: {
    left: '50%',
    marginLeft: -5,
  },
  beadLeft: {
    left: '18%',
    marginLeft: -5,
  },
  beadRight: {
    left: 'auto',
    right: '18%',
    marginRight: -5,
  },
});
