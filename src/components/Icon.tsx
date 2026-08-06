import { SymbolView, type AndroidSymbol, type SFSymbol } from 'expo-symbols';
import type { ColorValue, StyleProp, ViewStyle } from 'react-native';

type IconProps = {
  ios: SFSymbol;
  android: AndroidSymbol;
  size?: number;
  color?: ColorValue;
  style?: StyleProp<ViewStyle>;
};

/** Cross-platform icon via expo-symbols (SF Symbols + Material Symbols). */
export function Icon({ ios, android, size = 22, color, style }: IconProps) {
  return (
    <SymbolView
      name={{ ios, android, web: android }}
      size={size}
      tintColor={color}
      style={style}
    />
  );
}
