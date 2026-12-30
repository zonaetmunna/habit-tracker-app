import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { CheckButton } from './check-button';
import { HabitBadge } from './habit-badge';
import { StreakLabel } from './streak-label';

import { AppText } from '~/components/ui/app-text';
import { formatTime } from '~/lib/date-utils';
import type { Habit } from '~/lib/types';
import { spacing, useColors } from '~/theme';

type CheckInRowProps = {
  habit: Habit;
  done: boolean;
  streak: number;
  best: number;
  onToggle: (done: boolean) => void;
};

export function CheckInRow({ habit, done, streak, best, onToggle }: CheckInRowProps) {
  const colors = useColors();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingRight: spacing.md }}>
      <Pressable
        accessibilityRole="link"
        accessibilityHint="Opens streaks and history"
        onPress={() => router.push({ pathname: '/habit/[id]', params: { id: habit.id } })}
        style={({ pressed }) => ({
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.s12,
          paddingVertical: spacing.s12,
          paddingLeft: spacing.md,
          paddingRight: spacing.sm,
          backgroundColor: pressed ? colors.surfaceMuted : 'transparent',
        })}>
        <HabitBadge icon={habit.icon} color={habit.color} />
        <View style={{ flex: 1, gap: spacing.xxs }}>
          <AppText
            variant="headline"
            numberOfLines={2}
            style={done ? { color: colors.textSecondary } : undefined}>
            {habit.title}
          </AppText>
          {/* Wraps so a long streak note pushes the reminder time to its own line. */}
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              alignItems: 'center',
              columnGap: spacing.s12,
              rowGap: spacing.xxs,
            }}>
            <StreakLabel days={streak} best={best} daily={habit.frequency.length === 7} />
            {habit.reminder_time ? (
              <AppText variant="subhead" tone="tertiary">
                {formatTime(habit.reminder_time)}
              </AppText>
            ) : null}
          </View>
        </View>
      </Pressable>
      <CheckButton done={done} title={habit.title} onToggle={onToggle} />
    </View>
  );
}
