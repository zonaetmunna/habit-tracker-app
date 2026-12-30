import { Pressable, View } from 'react-native';

import { Icon } from '~/components/ui/icon';
import { radius, useColors } from '~/theme';

type CheckButtonProps = { done: boolean; title: string; onToggle: (done: boolean) => void };

export function CheckButton({ done, title, onToggle }: CheckButtonProps) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="checkbox"
      aria-checked={done}
      accessibilityLabel={done ? `Undo check-in for ${title}` : `Check in ${title}`}
      hitSlop={8}
      onPress={() => onToggle(!done)}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1, padding: 2 })}>
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: radius.full,
          borderWidth: 2,
          borderColor: done ? colors.accent : colors.separator,
          backgroundColor: done ? colors.accent : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        {done ? <Icon name="check" size={18} color={colors.onAccent} /> : null}
      </View>
    </Pressable>
  );
}
