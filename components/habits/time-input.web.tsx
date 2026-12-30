import { Pressable, View } from 'react-native';

import { AppText } from '~/components/ui/app-text';
import { formatTime, toTimeValue } from '~/lib/date-utils';
import { radius, spacing, useColors } from '~/theme';

type TimeInputProps = { minutes: number; onChange: (minutes: number) => void };

const STEP = 15;

// Web has no native time picker in @expo/ui, so a small stepper in 15-minute steps.
export function TimeInput({ minutes, onChange }: TimeInputProps) {
  const colors = useColors();
  const step = (delta: number) => onChange((((minutes + delta) % 1440) + 1440) % 1440);
  const stepButton = (label: string, delta: number, a11y: string) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      onPress={() => step(delta)}
      style={({ pressed }) => ({
        width: 36,
        height: 36,
        borderRadius: radius.full,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: pressed ? colors.accentSoft : colors.surfaceMuted,
      })}>
      <AppText variant="headline" tone="accent">
        {label}
      </AppText>
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
      {stepButton('−', -STEP, '15 minutes earlier')}
      <AppText
        variant="headline"
        style={{ minWidth: 84, textAlign: 'center', fontVariant: ['tabular-nums'] }}>
        {formatTime(toTimeValue(minutes))}
      </AppText>
      {stepButton('+', STEP, '15 minutes later')}
    </View>
  );
}
