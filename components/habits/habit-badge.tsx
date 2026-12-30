import { View } from 'react-native';

import { Icon } from '~/components/ui/icon';
import { habitIcon, radius, useHabitTint } from '~/theme';

export function HabitBadge({
  icon,
  color,
  size = 40,
}: {
  icon: string | null;
  color: string | null;
  size?: number;
}) {
  const tint = useHabitTint(color);
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: radius.md,
        borderCurve: 'continuous',
        backgroundColor: tint.bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Icon name={habitIcon(icon)} size={size * 0.5} color={tint.fg} />
    </View>
  );
}
