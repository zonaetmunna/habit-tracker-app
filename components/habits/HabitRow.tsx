import { View } from 'react-native';

import { Text } from '~/components/nativewindui/Text';
import { Toggle } from '~/components/nativewindui/Toggle';
import type { Habit } from '~/lib/supabase';

type HabitRowProps = {
  habit: Habit;
  completed: boolean;
  streak: number;
  onToggle: (completed: boolean) => void;
};

export function HabitRow({ habit, completed, streak, onToggle }: HabitRowProps) {
  return (
    <View className="flex-row items-center gap-3 rounded-xl bg-card p-4">
      <View className="flex-1">
        <Text variant="heading">{habit.title}</Text>
        <Text variant="subhead" color="tertiary">
          {streak === 1 ? '1 day streak' : `${streak} day streak`}
        </Text>
      </View>
      <Toggle value={completed} onValueChange={onToggle} />
    </View>
  );
}
