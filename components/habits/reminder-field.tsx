import { Host, Switch } from '@expo/ui';
import { View } from 'react-native';

import { TimeInput } from './time-input';

import { AppText } from '~/components/ui/app-text';
import { Icon } from '~/components/ui/icon';
import { pushSupported } from '~/lib/push';
import { spacing, useColors } from '~/theme';

type ReminderFieldProps = {
  enabled: boolean;
  minutes: number;
  onToggle: (enabled: boolean) => void;
  onChangeTime: (minutes: number) => void;
  error?: string;
};

export function ReminderField({
  enabled,
  minutes,
  onToggle,
  onChangeTime,
  error,
}: ReminderFieldProps) {
  const colors = useColors();
  return (
    <View style={{ padding: spacing.md, gap: spacing.s12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.s12 }}>
        <Icon name="bell" size={18} color={colors.accent} />
        <AppText variant="body" style={{ flex: 1 }}>
          Remind me
        </AppText>
        <Host matchContents seedColor={colors.accent}>
          <Switch value={enabled} onValueChange={onToggle} />
        </Host>
      </View>
      {enabled ? (
        <View
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <AppText variant="subhead" tone="secondary">
            At (your time zone)
          </AppText>
          <TimeInput minutes={minutes} onChange={onChangeTime} />
        </View>
      ) : null}
      {!pushSupported ? (
        <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' }}>
          <Icon name="info" size={15} color={colors.textTertiary} />
          <AppText variant="subhead" tone="tertiary" style={{ flex: 1 }}>
            {process.env.EXPO_OS === 'web'
              ? 'The time is saved here, but push reminders arrive only in the phone app.'
              : 'The time is saved, but push reminders are not switched on in this build yet.'}
          </AppText>
        </View>
      ) : null}
      {error ? (
        <AppText variant="subhead" tone="danger">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}
