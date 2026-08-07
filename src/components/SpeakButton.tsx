import { ActivityIndicator, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { Icon } from '@/components/Icon';
import { Colors, Radii, Spacing, TouchTarget, Typography } from '@/constants/theme';

type Props = {
  onPress: () => void;
  loading?: boolean;
  playing?: boolean;
  disabled?: boolean;
  label?: string;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

/** Compact listen / TTS control used on alphabet, speak, and quiz screens. */
export function SpeakButton({
  onPress,
  loading = false,
  playing = false,
  disabled = false,
  label = 'Listen',
  accessibilityLabel,
  style,
}: Props) {
  const busy = loading || playing;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        (pressed || playing) && styles.btnActive,
        (disabled || busy) && styles.btnDisabled,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator size="small" color={Colors.accent} />
      ) : (
        <Icon
          ios={playing ? 'speaker.wave.3.fill' : 'speaker.wave.2.fill'}
          android={playing ? 'volume-up' : 'volume-up'}
          size={20}
          color={Colors.accent}
        />
      )}
      <Text style={styles.label}>{loading ? 'Loading…' : playing ? 'Playing…' : label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    minHeight: TouchTarget,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.full,
    backgroundColor: Colors.accentSoft,
  },
  btnActive: {
    opacity: 0.92,
  },
  btnDisabled: {
    opacity: 0.55,
  },
  label: {
    ...Typography.subtitle,
    color: Colors.accent,
    fontSize: 15,
  },
});
