import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useState } from 'react';

import { minutesToDate } from './time-value';

import { Button } from '~/components/ui/button';
import { formatTime, toTimeValue } from '~/lib/date-utils';
import { useColors } from '~/theme';

type TimeInputProps = { minutes: number; onChange: (minutes: number) => void };

// Android: a button that opens the Material time picker dialog.
export function TimeInput({ minutes, onChange }: TimeInputProps) {
  const colors = useColors();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        title={formatTime(toTimeValue(minutes))}
        variant="secondary"
        size="sm"
        accessibilityHint="Opens a time picker"
        onPress={() => setOpen(true)}
      />
      {open ? (
        <DateTimePicker
          value={minutesToDate(minutes)}
          mode="time"
          accentColor={colors.accent}
          onChange={(event, date) => {
            setOpen(false);
            if (event.type === 'set' && date) onChange(date.getHours() * 60 + date.getMinutes());
          }}
        />
      ) : null}
    </>
  );
}
