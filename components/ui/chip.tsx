import { Pressable } from 'react-native';

import { AppText } from './app-text';

import { layout, radius, spacing, useColors } from '~/theme';

type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
  /** Share a row equally with sibling chips (weekday strip) instead of sizing to the label. */
  fill?: boolean;
};

export function Chip({ label, selected, onPress, accessibilityLabel, fill }: ChipProps) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="checkbox"
      aria-checked={selected}
      accessibilityLabel={accessibilityLabel ?? label}
      hitSlop={layout.hitSlop / 2}
      onPress={onPress}
      style={({ pressed }) => ({
        minWidth: fill ? 0 : 44,
        flex: fill ? 1 : undefined,
        minHeight: 40,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: fill ? 0 : spacing.s12,
        borderRadius: radius.full,
        backgroundColor: selected ? colors.accent : colors.surface,
        borderWidth: 1,
        borderColor: selected ? colors.accent : colors.separator,
        opacity: pressed ? 0.75 : 1,
      })}>
      <AppText
        variant="callout"
        style={{ color: selected ? colors.onAccent : colors.textSecondary }}>
        {label}
      </AppText>
    </Pressable>
  );
}
