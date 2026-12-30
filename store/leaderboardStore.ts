import { create } from 'zustand';

import type { LeaderboardFilter } from '~/lib/leaderboard';
import { supabase } from '~/lib/supabase';
import type { LeaderboardEntry } from '~/lib/types';

type Status = 'idle' | 'loading' | 'ready' | 'error';

interface LeaderboardState {
  rows: LeaderboardEntry[];
  /** Ids of the people I follow. */
  following: string[];
  filter: LeaderboardFilter;
  status: Status;
  error: string | null;

  fetch: (meId: string) => Promise<void>;
  setFilter: (filter: LeaderboardFilter) => void;
  toggleFollow: (meId: string, targetId: string) => Promise<void>;
  reset: () => void;
}

const LIMIT = 100;

export const useLeaderboardStore = create<LeaderboardState>((set, get) => ({
  rows: [],
  following: [],
  filter: 'everyone',
  status: 'idle',
  error: null,

  fetch: async (meId) => {
    set((state) => ({ status: state.status === 'ready' ? 'ready' : 'loading', error: null }));
    const [board, follows] = await Promise.all([
      supabase
        .from('leaderboard')
        .select('id, username, full_name, avatar_url, xp, level, current_streak, longest_streak')
        .limit(LIMIT),
      // RLS returns follow rows where I am either side; keep the ones I made.
      supabase.from('followers').select('following_id').eq('follower_id', meId),
    ]);
    const error = board.error ?? follows.error;
    if (error) {
      set({ status: 'error', error: error.message });
      return;
    }
    set({
      rows: board.data as LeaderboardEntry[],
      following: (follows.data ?? []).map((row) => row.following_id),
      status: 'ready',
    });
  },

  setFilter: (filter) => set({ filter }),

  // Optimistic, rolled back on failure.
  toggleFollow: async (meId, targetId) => {
    const wasFollowing = get().following.includes(targetId);
    const apply = (follow: boolean) =>
      set((state) => ({
        following: follow
          ? [...new Set([...state.following, targetId])]
          : state.following.filter((id) => id !== targetId),
      }));
    apply(!wasFollowing);

    const { error } = wasFollowing
      ? await supabase
          .from('followers')
          .delete()
          .eq('follower_id', meId)
          .eq('following_id', targetId)
      : await supabase.from('followers').insert({ follower_id: meId, following_id: targetId });
    if (error) {
      apply(wasFollowing);
      set({ error: error.message });
      throw error;
    }
  },

  reset: () => set({ rows: [], following: [], filter: 'everyone', status: 'idle', error: null }),
}));
