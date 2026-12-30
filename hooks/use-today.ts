import { useCallback, useEffect, useMemo, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { isScheduledOn, todayInZone } from '~/lib/date-utils';
import { tapFeedback } from '~/lib/haptics';
import { useHabitStore } from '~/store/habitStore';
import { useStreakStore } from '~/store/streakStore';
import { useUserStore } from '~/store/userStore';

// Data for the Today tab: the habits scheduled today in the profile's time zone,
// their check-ins and streaks, and a toggle that keeps xp in sync.
export function useToday() {
  const user = useUserStore((s) => s.user);
  const refreshProfile = useUserStore((s) => s.refreshProfile);
  const { habits, status, error, doneOnDate, logsDate } = useHabitStore(
    useShallow((s) => ({
      habits: s.habits,
      status: s.status,
      error: s.error,
      doneOnDate: s.doneOnDate,
      logsDate: s.logsDate,
    }))
  );
  const streaks = useStreakStore((s) => s.streaksByHabit);
  const [refreshing, setRefreshing] = useState(false);
  const today = todayInZone(user?.timezone);

  const load = useCallback(async () => {
    const habitStore = useHabitStore.getState();
    await Promise.all([
      habitStore.fetchHabits(),
      habitStore.fetchLogsForDate(today),
      useStreakStore.getState().fetchStreaks(),
      useUserStore.getState().refreshProfile(),
    ]);
  }, [today]);

  useEffect(() => {
    load();
  }, [load]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const scheduled = useMemo(
    () => habits.filter((habit) => isScheduledOn(habit.frequency, today)),
    [habits, today]
  );
  const isDone = (habitId: string) => logsDate === today && !!doneOnDate[habitId];
  const doneCount = scheduled.filter((habit) => isDone(habit.id)).length;
  const bestStreak = Math.max(0, ...Object.values(streaks).map((s) => s.current_streak));

  const toggle = async (habitId: string, completed: boolean) => {
    tapFeedback(completed && doneCount + 1 === scheduled.length);
    try {
      await useHabitStore.getState().toggleCheckIn(habitId, today, completed);
      await Promise.all([useStreakStore.getState().fetchStreaks(), refreshProfile()]);
    } catch {
      // The store rolled the row back and keeps the message for the banner.
    }
  };

  return {
    today,
    user,
    scheduled,
    restCount: habits.length - scheduled.length,
    hasHabits: habits.length > 0,
    status,
    error,
    refreshing,
    refresh,
    isDone,
    doneCount,
    bestStreak,
    streakOf: (habitId: string) => streaks[habitId]?.current_streak ?? 0,
    bestOf: (habitId: string) => streaks[habitId]?.longest_streak ?? 0,
    toggle,
    clearError: () => useHabitStore.getState().clearError(),
  };
}
