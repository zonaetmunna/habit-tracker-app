import { DateTimePicker } from '@expo/ui/community/datetime-picker';

import { minutesToDate } from './time-value';

import { useColors } from '~/theme';

type TimeInputProps = { minutes: number; onChange: (minutes: number) => void };

// iOS: the compact native time picker, shown inline.
export function TimeInput({ minutes, onChange }: TimeInputProps) {
  const colors = useColors();
  return (
    <DateTimePicker
      value={minutesToDate(minutes)}
      mode="time"
      display="compact"
      accentColor={colors.accent}
      onValueChange={(_, date) => onChange(date.getHours() * 60 + date.getMinutes())}
    />
  );
}
