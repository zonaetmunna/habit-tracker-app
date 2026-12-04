import { create } from 'zustand';

import { HabitStreak, supabase } from '~/lib/supabase';

interface StreakState {
  streaksByHabit: Record<string, HabitStreak>;
  error: string | null;
  fetchStreaks: () => Promise<void>;
  subscribe: (userId: string) => () => void;
}

export const useStreakStore = create<StreakState>((set, get) => ({
  streaksByHabit: {},
  error: null,

  fetchStreaks: async () => {
    const { data, error } = await supabase.from('habit_streaks').select('*');
    if (error) {
      set({ error: error.message });
      return;
    }

    const streaksByHabit: Record<string, HabitStreak> = {};
    for (const streak of data as HabitStreak[]) {
      streaksByHabit[streak.habit_id] = streak;
    }
    set({ streaksByHabit, error: null });
  },

  // Streaks are computed by the habit_streaks view, so any check-in change on any
  // device just triggers a refetch. Returns the cleanup for useEffect.
  subscribe: (userId) => {
    const channel = supabase
      .channel(`habit-logs:${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'habit_logs', filter: `user_id=eq.${userId}` },
        () => get().fetchStreaks()
      )
      .subscribe();

    get().fetchStreaks();

    return () => {
      supabase.removeChannel(channel);
    };
  },
}));
