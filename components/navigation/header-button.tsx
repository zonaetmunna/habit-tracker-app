import { Pressable } from 'react-native';

import { Icon } from '~/components/ui/icon';
import { useColors, type IconName } from '~/theme';

type HeaderButtonProps = { icon: IconName; label: string; onPress: () => void };

export function HeaderButton({ icon, label, onPress }: HeaderButtonProps) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={10}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, paddingHorizontal: 6 })}>
      <Icon name={icon} size={22} color={colors.accent} />
    </Pressable>
  );
}
