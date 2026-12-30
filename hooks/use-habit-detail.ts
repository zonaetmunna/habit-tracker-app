import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { confirmAction } from '~/lib/confirm';
import { isScheduledOn, todayInZone } from '~/lib/date-utils';
import { tapFeedback } from '~/lib/haptics';
import { buildHeatmap, completionStats, heatmapStart } from '~/lib/heatmap';
import { useHabitStore } from '~/store/habitStore';
import { useStreakStore } from '~/store/streakStore';
import { useUserStore } from '~/store/userStore';

const WEEKS = 12;

// Streaks, a 12-week calendar and completion rate for one habit, plus its actions.
export function useHabitDetail(habitId: string) {
  const timezone = useUserStore((s) => s.user?.timezone);
  const habit = useHabitStore((s) => s.habits.find((h) => h.id === habitId));
  const habitsStatus = useHabitStore((s) => s.status);
  const doneDates = useHabitStore((s) => s.history[habitId]);
  const doneToday = useHabitStore((s) => !!s.doneOnDate[habitId]);
  const logsDate = useHabitStore((s) => s.logsDate);
  const streak = useStreakStore((s) => s.streaksByHabit[habitId]);
  const [archiving, setArchiving] = useState(false);
  const today = todayInZone(timezone);

  const load = useCallback(() => {
    const store = useHabitStore.getState();
    if (store.status !== 'ready') store.fetchHabits();
    if (store.logsDate !== today) store.fetchLogsForDate(today);
    store.fetchHistory(habitId, heatmapStart(today, WEEKS));
    useStreakStore.getState().fetchStreaks();
  }, [habitId, today]);

  useEffect(load, [load]);

  const weeks = useMemo(
    () =>
      habit && doneDates
        ? buildHeatmap({
            today,
            weeks: WEEKS,
            frequency: habit.frequency,
            doneDates: new Set(doneDates),
            createdOn: todayInZone(timezone, new Date(habit.created_at)),
          })
        : null,
    [habit, doneDates, today, timezone]
  );

  const toggleToday = async (completed: boolean) => {
    tapFeedback(completed);
    try {
      await useHabitStore.getState().toggleCheckIn(habitId, today, completed);
      await Promise.all([
        useStreakStore.getState().fetchStreaks(),
        useUserStore.getState().refreshProfile(),
      ]);
    } catch {
      // Rolled back in the store.
    }
  };

  const archive = async () => {
    if (!habit) return;
    const ok = await confirmAction(
      `Archive “${habit.title}”?`,
      'It leaves your lists, streaks and reminders. Past check-ins and the XP you earned stay.',
      'Archive'
    );
    if (!ok) return;
    setArchiving(true);
    try {
      await useHabitStore.getState().archiveHabit(habitId);
      router.back();
    } finally {
      setArchiving(false);
    }
  };

  return {
    habit,
    loading: !habit && (habitsStatus === 'idle' || habitsStatus === 'loading'),
    weeks,
    stats: weeks ? completionStats(weeks) : null,
    currentStreak: streak?.current_streak ?? 0,
    bestStreak: streak?.longest_streak ?? 0,
    scheduledToday: !!habit && isScheduledOn(habit.frequency, today),
    doneToday: logsDate === today && doneToday,
    toggleToday,
    archive,
    archiving,
    reload: load,
  };
}
