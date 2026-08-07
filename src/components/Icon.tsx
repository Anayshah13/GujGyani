import { MaterialIcons } from '@expo/vector-icons';
import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Platform, type ColorValue, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

type IconProps = {
  /** SF Symbol name (iOS). */
  ios: SFSymbol;
  /** Material Icons name (Android / web). Use underscores or hyphens. */
  android: string;
  size?: number;
  color?: ColorValue;
  style?: StyleProp<ViewStyle | TextStyle>;
};

/** Cross-platform icon: SF Symbols on iOS, Material Icons elsewhere (SDK 54). */
export function Icon({ ios, android, size = 22, color, style }: IconProps) {
  if (Platform.OS === 'ios') {
    return (
      <SymbolView
        name={ios}
        size={size}
        tintColor={color}
        style={style as StyleProp<ViewStyle>}
      />
    );
  }

  const materialName = android.replace(/_/g, '-') as React.ComponentProps<
    typeof MaterialIcons
  >['name'];

  return (
    <MaterialIcons
      name={materialName}
      size={size}
      color={typeof color === 'string' ? color : undefined}
      style={style as StyleProp<TextStyle>}
    />
  );
}
