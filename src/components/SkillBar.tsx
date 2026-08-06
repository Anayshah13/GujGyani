import { StyleSheet, Text, View } from 'react-native';

import { ProgressBar } from '@/components/ProgressBar';
import { Colors, Spacing, Typography } from '@/constants/theme';

type SkillBarProps = {
  name: string;
  value: number;
};

function barColor(value: number) {
  if (value < 40) return Colors.error;
  if (value < 65) return Colors.amber;
  return Colors.success;
}

export function SkillBar({ name, value }: SkillBarProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
      <ProgressBar progress={value / 100} color={barColor(value)} height={8} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: Spacing.xs,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    ...Typography.body,
    color: Colors.text,
    fontWeight: '600',
  },
  value: {
    ...Typography.caption,
    color: Colors.textSecondary,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
