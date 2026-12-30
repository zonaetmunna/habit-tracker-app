import { View } from 'react-native';

import { radius, useColors } from '~/theme';

export function ProgressBar({ value, height = 8 }: { value: number; height?: number }) {
  const colors = useColors();
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={{
        height,
        borderRadius: radius.full,
        backgroundColor: colors.surfaceMuted,
        overflow: 'hidden',
      }}>
      <View
        style={{
          width: `${percent}%`,
          height,
          borderRadius: radius.full,
          backgroundColor: colors.accent,
        }}
      />
    </View>
  );
}
