import { Pressable, View } from 'react-native';

import { HabitBadge } from './habit-badge';

import { HABIT_COLORS, HABIT_ICONS, radius, spacing, useColors, useHabitTint } from '~/theme';

type LookPickerProps = {
  icon: string;
  color: string;
  onChangeIcon: (icon: string) => void;
  onChangeColor: (color: string) => void;
};

function ColorDot({
  color,
  selected,
  onPress,
}: {
  color: string;
  selected: boolean;
  onPress: () => void;
}) {
  const colors = useColors();
  const tint = useHabitTint(color);
  return (
    <Pressable
      accessibilityRole="radio"
      aria-checked={selected}
      accessibilityLabel={`${color} colour`}
      onPress={onPress}
      style={{
        width: 36,
        height: 36,
        borderRadius: radius.full,
        borderWidth: 2,
        borderColor: selected ? colors.text : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <View
        style={{ width: 26, height: 26, borderRadius: radius.full, backgroundColor: tint.fg }}
      />
    </Pressable>
  );
}

export function LookPicker({ icon, color, onChangeIcon, onChangeColor }: LookPickerProps) {
  const colors = useColors();
  return (
    <View style={{ padding: spacing.md, gap: spacing.md }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {HABIT_COLORS.map((c) => (
          <ColorDot key={c} color={c} selected={c === color} onPress={() => onChangeColor(c)} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {HABIT_ICONS.map((name) => (
          <Pressable
            key={name}
            accessibilityRole="radio"
            aria-checked={name === icon}
            accessibilityLabel={`${name.replace('-', ' ')} icon`}
            onPress={() => onChangeIcon(name)}
            style={{
              borderRadius: radius.md + 2,
              borderWidth: 2,
              borderColor: name === icon ? colors.text : 'transparent',
              padding: 1,
            }}>
            <HabitBadge icon={name} color={color} size={40} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}
