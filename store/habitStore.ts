import { create } from 'zustand';

import { Habit, HabitLog, supabase } from '~/lib/supabase';

interface HabitState {
  habits: Habit[];
  habitLogs: HabitLog[];
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchHabits: () => Promise<void>;
  fetchHabitLogs: (startDate: string, endDate: string) => Promise<void>;
  fetchHabitLogsForDate: (date: string) => Promise<void>;
  createHabit: (habitData: Partial<Habit>) => Promise<Habit>;
  updateHabit: (id: string, updates: Partial<Habit>) => Promise<Habit>;
  deleteHabit: (id: string) => Promise<void>;
  logHabitCompletion: (habitId: string, date: string, completed: boolean) => Promise<HabitLog>;
  clearError: () => void;
  getHabitsForDate: (date: string) => Habit[];
  getHabitLogsForDate: (date: string) => HabitLog[];
}

export const useHabitStore = create<HabitState>((set, get) => ({
  habits: [],
  habitLogs: [],
  isLoading: false,
  error: null,

  // Fetch all habits for the current user
  fetchHabits: async () => {
    try {
      set({ isLoading: true, error: null });

      const { data, error } = await supabase
        .from('habits')
        .select('*')
        .eq('is_active', true)
        .order('created_at');

      if (error) throw error;

      set({
        habits: data as Habit[],
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch habits',
        isLoading: false,
      });
    }
  },

  // Fetch habit logs for a date range
  fetchHabitLogs: async (startDate: string, endDate: string) => {
    try {
      set({ isLoading: true, error: null });

      const { data, error } = await supabase
        .from('habit_logs')
        .select('*')
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date', { ascending: false });

      if (error) throw error;

      set({
        habitLogs: data as HabitLog[],
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch habit logs',
        isLoading: false,
      });
    }
  },

  // Fetch habit logs for a specific date
  fetchHabitLogsForDate: async (date: string) => {
    try {
      set({ isLoading: true, error: null });

      const { data, error } = await supabase.from('habit_logs').select('*').eq('date', date);

      if (error) throw error;

      set({
        habitLogs: data as HabitLog[],
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch habit logs',
        isLoading: false,
      });
    }
  },

  // Create a new habit
  createHabit: async (habitData: Partial<Habit>) => {
    try {
      set({ isLoading: true, error: null });

      const { data, error } = await supabase
        .from('habits')
        .insert([
          {
            ...habitData,
            is_active: true,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      const newHabit = data as Habit;

      // Update local state
      set((state) => ({
        habits: [...state.habits, newHabit],
        isLoading: false,
      }));

      return newHabit;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to create habit',
        isLoading: false,
      });
      throw error;
    }
  },

  // Update an existing habit
  updateHabit: async (id: string, updates: Partial<Habit>) => {
    try {
      set({ isLoading: true, error: null });

      const { data, error } = await supabase
        .from('habits')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      const updatedHabit = data as Habit;

      // Update local state
      set((state) => ({
        habits: state.habits.map((habit) => (habit.id === id ? updatedHabit : habit)),
        isLoading: false,
      }));

      return updatedHabit;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update habit',
        isLoading: false,
      });
      throw error;
    }
  },

  // Delete a habit (mark as inactive)
  deleteHabit: async (id: string) => {
    try {
      set({ isLoading: true, error: null });

      // Set is_active to false instead of actually deleting the habit
      const { error } = await supabase.from('habits').update({ is_active: false }).eq('id', id);

      if (error) throw error;

      // Update local state
      set((state) => ({
        habits: state.habits.filter((habit) => habit.id !== id),
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete habit',
        isLoading: false,
      });
      throw error;
    }
  },

  // Log habit completion for a specific date
  logHabitCompletion: async (habitId: string, date: string, completed: boolean) => {
    try {
      set({ isLoading: true, error: null });

      // Check if a log already exists for this habit and date
      const { data: existingLogs } = await supabase
        .from('habit_logs')
        .select('*')
        .eq('habit_id', habitId)
        .eq('date', date)
        .maybeSingle();

      let result;

      if (existingLogs) {
        // Update existing log
        const { data, error } = await supabase
          .from('habit_logs')
          .update({ completed })
          .eq('id', existingLogs.id)
          .select()
          .single();

        if (error) throw error;
        result = data;
      } else {
        // Create new log
        const { data, error } = await supabase
          .from('habit_logs')
          .insert([
            {
              habit_id: habitId,
              date,
              completed,
            },
          ])
          .select()
          .single();

        if (error) throw error;
        result = data;
      }

      const logEntry = result as HabitLog;

      // Update local state
      set((state) => {
        const updatedLogs = state.habitLogs.filter(
          (log) => !(log.habit_id === habitId && log.date === date)
        );

        return {
          habitLogs: [...updatedLogs, logEntry],
          isLoading: false,
        };
      });

      return logEntry;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to log habit completion',
        isLoading: false,
      });
      throw error;
    }
  },

  // Clear error message
  clearError: () => {
    set({ error: null });
  },

  // Get habits scheduled for a specific date
  getHabitsForDate: (date: string) => {
    const dayOfWeek = new Date(date)
      .toLocaleDateString('en-US', { weekday: 'short' })
      .substring(0, 3);
    return get().habits.filter((habit) => habit.is_active && habit.frequency.includes(dayOfWeek));
  },

  // Get habit logs for a specific date
  getHabitLogsForDate: (date: string) => {
    return get().habitLogs.filter((log) => log.date === date);
  },
}));
