import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { HabitBadge } from './habit-badge';

import { AppText } from '~/components/ui/app-text';
import { Icon } from '~/components/ui/icon';
import { describeFrequency, formatTime } from '~/lib/date-utils';
import type { Habit } from '~/lib/types';
import { spacing, useColors } from '~/theme';

export function HabitListRow({ habit, streak }: { habit: Habit; streak: number }) {
  const colors = useColors();
  const meta = [
    describeFrequency(habit.frequency),
    habit.reminder_time ? formatTime(habit.reminder_time) : null,
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => router.push({ pathname: '/habit/[id]', params: { id: habit.id } })}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.s12,
        padding: spacing.md,
        paddingVertical: spacing.s12,
        backgroundColor: pressed ? colors.surfaceMuted : 'transparent',
      })}>
      <HabitBadge icon={habit.icon} color={habit.color} />
      <View style={{ flex: 1, gap: spacing.xxs }}>
        <AppText variant="headline" numberOfLines={2}>
          {habit.title}
        </AppText>
        <AppText variant="subhead" tone="tertiary" numberOfLines={1}>
          {meta}
        </AppText>
      </View>
      {streak > 0 ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xxs }}>
          <Icon name="flame" size={14} color={colors.streak} />
          <AppText variant="callout" tone="secondary" style={{ fontVariant: ['tabular-nums'] }}>
            {streak}
          </AppText>
        </View>
      ) : null}
      <Icon name="chevron" size={14} color={colors.textTertiary} />
    </Pressable>
  );
}
