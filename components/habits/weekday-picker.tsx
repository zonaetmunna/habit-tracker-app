import { View } from 'react-native';

import { AppText } from '~/components/ui/app-text';
import { Chip } from '~/components/ui/chip';
import { describeFrequency, WEEKDAYS } from '~/lib/date-utils';
import { toggleDay } from '~/lib/habit-form';
import { spacing } from '~/theme';

const PRESETS: { label: string; days: string[] }[] = [
  { label: 'Every day', days: [...WEEKDAYS] },
  { label: 'Sun–Thu', days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'] },
  { label: 'Weekdays', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] },
];

type WeekdayPickerProps = { value: string[]; onChange: (days: string[]) => void; error?: string };

export function WeekdayPicker({ value, onChange, error }: WeekdayPickerProps) {
  const current = describeFrequency(value);
  return (
    <View style={{ padding: spacing.md, gap: spacing.s12 }}>
      <View style={{ flexDirection: 'row', gap: spacing.xs }}>
        {WEEKDAYS.map((day) => (
          <Chip
            key={day}
            label={day.slice(0, 2)}
            accessibilityLabel={day}
            selected={value.includes(day)}
            fill
            onPress={() => onChange(toggleDay(value, day))}
          />
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {PRESETS.map((preset) => (
          <Chip
            key={preset.label}
            label={preset.label}
            selected={current === preset.label}
            onPress={() => onChange(preset.days)}
          />
        ))}
      </View>
      <AppText variant="subhead" tone={error ? 'danger' : 'tertiary'}>
        {error ?? (value.length ? `Scheduled: ${current}. Streaks count these days only.` : '')}
      </AppText>
    </View>
  );
}
