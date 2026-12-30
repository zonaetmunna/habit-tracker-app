import { Ionicons } from '@expo/vector-icons';
import { SymbolView } from 'expo-symbols';

import { icons, type IconName } from '~/theme';

type IconProps = { name: IconName; size?: number; color: string };

// SF Symbols on iOS, Material Symbols on Android, Ionicons on web.
export function Icon({ name, size = 20, color }: IconProps) {
  const source = icons[name];
  const fallback = <Ionicons name={source.ion} size={size} color={color} />;
  if (process.env.EXPO_OS === 'web') return fallback;
  return (
    <SymbolView
      name={{ ios: source.sf, android: source.md }}
      size={size}
      tintColor={color}
      fallback={fallback}
    />
  );
}
