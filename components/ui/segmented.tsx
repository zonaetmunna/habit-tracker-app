import { Pressable, View } from 'react-native';

import { AppText } from './app-text';

import { radius, spacing, useColors } from '~/theme';

type SegmentedProps<T extends string> = {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

export function Segmented<T extends string>({ options, value, onChange }: SegmentedProps<T>) {
  const colors = useColors();
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        backgroundColor: colors.surfaceMuted,
        borderRadius: radius.md,
        borderCurve: 'continuous',
        padding: 3,
      }}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            aria-selected={selected}
            onPress={() => onChange(option.value)}
            style={{
              flex: 1,
              minHeight: 36,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: spacing.s12,
              borderRadius: radius.sm,
              borderCurve: 'continuous',
              backgroundColor: selected ? colors.surface : 'transparent',
              boxShadow: selected ? '0 1px 2px rgba(0, 0, 0, 0.08)' : undefined,
            }}>
            <AppText variant="callout" tone={selected ? 'primary' : 'secondary'}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
