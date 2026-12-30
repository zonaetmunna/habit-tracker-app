import { Host, Picker } from '@expo/ui';
import { View } from 'react-native';

import { AppText } from '~/components/ui/app-text';
import { Icon } from '~/components/ui/icon';
import { timeZoneLabel, timeZoneOptions } from '~/lib/timezones';
import { spacing, useColors } from '~/theme';

type TimezoneRowProps = { value: string; onChange: (zone: string) => void; disabled?: boolean };

// The time zone decides when "today" starts for streaks and when reminders fire.
export function TimezoneRow({ value, onChange, disabled }: TimezoneRowProps) {
  const colors = useColors();
  return (
    <View
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.s12, padding: spacing.md }}>
      <Icon name="globe" size={18} color={colors.accent} />
      <AppText variant="body" style={{ flex: 1 }}>
        Time zone
      </AppText>
      <Host matchContents seedColor={colors.accent}>
        <Picker
          selectedValue={value}
          onValueChange={(zone) => onChange(String(zone))}
          enabled={!disabled}
          accessibilityLabel="Time zone">
          {timeZoneOptions(value).map((zone) => (
            <Picker.Item key={zone} label={timeZoneLabel(zone)} value={zone} />
          ))}
        </Picker>
      </Host>
    </View>
  );
}
