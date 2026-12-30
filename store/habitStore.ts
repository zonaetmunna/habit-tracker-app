import { create } from 'zustand';

import { supabase } from '~/lib/supabase';
import type { Habit, HabitInput } from '~/lib/types';

type Status = 'idle' | 'loading' | 'ready' | 'error';

const message = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

interface HabitState {
  habits: Habit[];
  status: Status;
  error: string | null;
  /** Check-ins of one day (normally today): habit id -> done. */
  logsDate: string | null;
  doneOnDate: Record<string, boolean>;
  /** Done dates per habit for the detail heatmap. */
  history: Record<string, string[]>;

  fetchHabits: () => Promise<void>;
  fetchLogsForDate: (date: string) => Promise<void>;
  toggleCheckIn: (habitId: string, date: string, completed: boolean) => Promise<void>;
  createHabit: (input: HabitInput) => Promise<Habit>;
  updateHabit: (id: string, input: HabitInput) => Promise<Habit>;
  archiveHabit: (id: string) => Promise<void>;
  fetchHistory: (habitId: string, from: string) => Promise<void>;
  clearError: () => void;
  reset: () => void;
}

const initial = {
  habits: [],
  status: 'idle' as Status,
  error: null,
  logsDate: null,
  doneOnDate: {},
  history: {},
};

export const useHabitStore = create<HabitState>((set, get) => ({
  ...initial,

  fetchHabits: async () => {
    set((state) => ({ status: state.status === 'ready' ? 'ready' : 'loading', error: null }));
    const { data, error } = await supabase
      .from('habits')
      .select('*')
      .eq('is_active', true)
      .order('created_at');
    if (error) {
      set({ status: 'error', error: error.message });
      return;
    }
    set({ habits: data as Habit[], status: 'ready' });
  },

  fetchLogsForDate: async (date) => {
    const { data, error } = await supabase
      .from('habit_logs')
      .select('habit_id, completed')
      .eq('date', date);
    if (error) {
      set({ error: error.message });
      return;
    }
    const doneOnDate: Record<string, boolean> = {};
    for (const log of data) doneOnDate[log.habit_id] = log.completed;
    set({ logsDate: date, doneOnDate });
  },

  // Optimistic: the row flips at once and rolls back if the upsert fails.
  toggleCheckIn: async (habitId, date, completed) => {
    const previous = get().doneOnDate[habitId] ?? false;
    const patch = (value: boolean) =>
      set((state) =>
        state.logsDate === date ? { doneOnDate: { ...state.doneOnDate, [habitId]: value } } : {}
      );
    patch(completed);

    // One row per habit and day: a second toggle updates the same row.
    const { error } = await supabase
      .from('habit_logs')
      .upsert({ habit_id: habitId, date, completed }, { onConflict: 'habit_id,date' });
    if (error) {
      patch(previous);
      set({ error: 'Could not save the check-in. Check your connection and try again.' });
      throw error;
    }

    set((state) => {
      const dates = state.history[habitId];
      if (!dates) return {};
      const next = completed ? [...new Set([...dates, date])] : dates.filter((d) => d !== date);
      return { history: { ...state.history, [habitId]: next } };
    });
  },

  createHabit: async (input) => {
    const { data, error } = await supabase.from('habits').insert(input).select().single();
    if (error) throw new Error(message(error, 'Could not create the habit'));
    const habit = data as Habit;
    set((state) => ({ habits: [...state.habits, habit] }));
    return habit;
  },

  updateHabit: async (id, input) => {
    const { data, error } = await supabase
      .from('habits')
      .update(input)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(message(error, 'Could not save the habit'));
    const habit = data as Habit;
    set((state) => ({ habits: state.habits.map((h) => (h.id === id ? habit : h)) }));
    return habit;
  },

  // Soft delete: history stays, the habit leaves lists, streaks and reminders.
  archiveHabit: async (id) => {
    const { error } = await supabase.from('habits').update({ is_active: false }).eq('id', id);
    if (error) throw new Error(message(error, 'Could not archive the habit'));
    set((state) => ({ habits: state.habits.filter((h) => h.id !== id) }));
  },

  fetchHistory: async (habitId, from) => {
    const { data, error } = await supabase
      .from('habit_logs')
      .select('date')
      .eq('habit_id', habitId)
      .eq('completed', true)
      .gte('date', from)
      .order('date');
    if (error) {
      set({ error: error.message });
      return;
    }
    set((state) => ({ history: { ...state.history, [habitId]: data.map((row) => row.date) } }));
  },

  clearError: () => set({ error: null }),

  reset: () => set(initial),
}));
