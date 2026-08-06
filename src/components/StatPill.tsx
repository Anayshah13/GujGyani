import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Colors, Radii, Spacing, Typography } from '@/constants/theme';

type StatPillProps = {
  icon?: string;
  label: string;
  value: string | number;
  tone?: 'default' | 'gold' | 'accent';
  style?: StyleProp<ViewStyle>;
};

export function StatPill({
  icon,
  label,
  value,
  tone = 'default',
  style,
}: StatPillProps) {
  return (
    <View
      style={[
        styles.pill,
        tone === 'gold' && styles.gold,
        tone === 'accent' && styles.accent,
        style,
      ]}>
      {icon ? <Text style={styles.icon}>{icon}</Text> : null}
      <View>
        <Text style={styles.value}>{value}</Text>
        <Text style={styles.label}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.lg,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 48,
  },
  gold: {
    backgroundColor: Colors.accentSoft,
    borderColor: '#EBD5BC',
  },
  accent: {
    backgroundColor: Colors.accentSoft,
    borderColor: '#EBD5BC',
  },
  icon: {
    fontSize: 16,
  },
  value: {
    ...Typography.subtitle,
    fontSize: 15,
    color: Colors.text,
  },
  label: {
    ...Typography.caption,
    fontSize: 11,
    marginTop: -1,
  },
});
