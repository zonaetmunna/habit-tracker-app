import { router, Stack } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView } from 'react-native';
import { useShallow } from 'zustand/react/shallow';

import { HabitListRow } from '~/components/habits/habit-list-row';
import { HeaderButton } from '~/components/navigation/header-button';
import { Button } from '~/components/ui/button';
import { ErrorState, LoadingState, MessageState } from '~/components/ui/screen-states';
import { Section } from '~/components/ui/section';
import { useHabitStore } from '~/store/habitStore';
import { useStreakStore } from '~/store/streakStore';
import { spacing, useColors } from '~/theme';

export default function HabitsScreen() {
  const colors = useColors();
  const { habits, status, error } = useHabitStore(
    useShallow((s) => ({ habits: s.habits, status: s.status, error: s.error }))
  );
  const streaks = useStreakStore((s) => s.streaksByHabit);
  const load = () => {
    useHabitStore.getState().fetchHabits();
    useStreakStore.getState().fetchStreaks();
  };
  useEffect(load, []);
  const add = () => router.push('/habit-form');

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => <HeaderButton icon="plus" label="New habit" onPress={add} />,
        }}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={{
          padding: spacing.md,
          gap: spacing.lg,
          paddingBottom: spacing.xxl,
        }}>
        {status === 'idle' || status === 'loading' ? (
          <LoadingState />
        ) : status === 'error' ? (
          <ErrorState message={error ?? 'Could not load your habits.'} onRetry={load} />
        ) : habits.length === 0 ? (
          <MessageState
            icon="habits"
            title="No habits yet"
            body="Pick something small and specific, like “Read 10 pages” or “Fajr walk 20 min”."
            action={{ title: 'Add a habit', onPress: add }}
          />
        ) : (
          <>
            <Section
              title={`${habits.length} active habit${habits.length === 1 ? '' : 's'}`}
              footer="Tap a habit for its streak, calendar and settings. Archived habits keep their history.">
              {habits.map((habit) => (
                <HabitListRow
                  key={habit.id}
                  habit={habit}
                  streak={streaks[habit.id]?.current_streak ?? 0}
                />
              ))}
            </Section>
            <Button title="New habit" icon="plus" variant="secondary" onPress={add} />
          </>
        )}
      </ScrollView>
    </>
  );
}
