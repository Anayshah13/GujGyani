import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Colors, Radii, Spacing, Typography } from '@/constants/theme';

type ProgressBarProps = {
  progress: number;
  height?: number;
  color?: string;
  trackColor?: string;
  label?: string;
  showPercent?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function ProgressBar({
  progress,
  height = 10,
  color = Colors.accent,
  trackColor = Colors.accentSoft,
  label,
  showPercent = false,
  style,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(1, progress));

  return (
    <View style={style}>
      {(label || showPercent) && (
        <View style={styles.row}>
          {label ? <Text style={styles.label}>{label}</Text> : <View />}
          {showPercent ? (
            <Text style={styles.percent}>{Math.round(clamped * 100)}%</Text>
          ) : null}
        </View>
      )}
      <View style={[styles.track, { height, backgroundColor: trackColor }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${clamped * 100}%`,
              backgroundColor: color,
              height,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  label: {
    ...Typography.caption,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  percent: {
    ...Typography.caption,
    color: Colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  track: {
    width: '100%',
    borderRadius: Radii.full,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: Radii.full,
  },
});
