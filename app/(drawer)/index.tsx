import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { FlatList, View } from 'react-native';

import { Container } from '~/components/Container';
import { HabitListEmpty } from '~/components/habits/HabitListEmpty';
import { HabitRow } from '~/components/habits/HabitRow';
import { TodayProgress } from '~/components/habits/TodayProgress';
import { getCurrentDate, isHabitScheduledForToday } from '~/lib/date-utils';
import { useHabitStore } from '~/store/habitStore';
import { useStreakStore } from '~/store/streakStore';

export default function Home() {
  const { habits, habitLogs, isLoading, error } = useHabitStore();
  const { fetchHabits, fetchHabitLogsForDate, logHabitCompletion } = useHabitStore();
  const { streaksByHabit, fetchStreaks } = useStreakStore();
  const today = getCurrentDate();

  const refresh = () => {
    fetchHabits();
    fetchHabitLogsForDate(today);
    fetchStreaks();
  };

  useEffect(() => {
    refresh();
  }, [today]);

  const todaysHabits = habits.filter((habit) => isHabitScheduledForToday(habit.frequency));
  const doneIds = new Set(
    habitLogs.filter((log) => log.date === today && log.completed).map((log) => log.habit_id)
  );
  const doneCount = todaysHabits.filter((habit) => doneIds.has(habit.id)).length;

  // The store keeps the error message, so a failed check-in only needs swallowing here.
  const toggle = (habitId: string, completed: boolean) =>
    logHabitCompletion(habitId, today, completed).catch(() => {});

  return (
    <>
      <Stack.Screen options={{ title: 'Home' }} />
      <Container>
        <TodayProgress done={doneCount} total={todaysHabits.length} />
        <FlatList
          data={todaysHabits}
          keyExtractor={(habit) => habit.id}
          renderItem={({ item }) => (
            <HabitRow
              habit={item}
              completed={doneIds.has(item.id)}
              streak={streaksByHabit[item.id]?.current_streak ?? 0}
              onToggle={(completed) => toggle(item.id, completed)}
            />
          )}
          ItemSeparatorComponent={() => <View className="h-3" />}
          ListEmptyComponent={isLoading ? null : <HabitListEmpty error={error} />}
          refreshing={isLoading}
          onRefresh={refresh}
        />
      </Container>
    </>
  );
}
