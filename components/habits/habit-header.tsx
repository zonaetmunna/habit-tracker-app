import { View } from 'react-native';

import { HabitBadge } from './habit-badge';

import { AppText } from '~/components/ui/app-text';
import { describeFrequency, formatTime } from '~/lib/date-utils';
import type { Habit } from '~/lib/types';
import { spacing } from '~/theme';

export function HabitHeader({ habit }: { habit: Habit }) {
  const schedule = [
    describeFrequency(habit.frequency),
    habit.reminder_time ? `reminder ${formatTime(habit.reminder_time)}` : null,
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
      <HabitBadge icon={habit.icon} color={habit.color} size={56} />
      <View style={{ flex: 1, gap: spacing.xs }}>
        <AppText variant="title" selectable>
          {habit.title}
        </AppText>
        <AppText variant="subhead" tone="tertiary">
          {schedule}
        </AppText>
        {habit.description ? (
          <AppText variant="body" tone="secondary" selectable>
            {habit.description}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}
