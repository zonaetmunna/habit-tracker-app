import { useCallback, useEffect, useMemo, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { tapFeedback } from '~/lib/haptics';
import { rankLeaderboard } from '~/lib/leaderboard';
import { useLeaderboardStore } from '~/store/leaderboardStore';
import { useUserStore } from '~/store/userStore';

export function useLeaderboard() {
  const meId = useUserStore((s) => s.user?.id);
  const { rows, following, filter, status, error } = useLeaderboardStore(
    useShallow((s) => ({
      rows: s.rows,
      following: s.following,
      filter: s.filter,
      status: s.status,
      error: s.error,
    }))
  );
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (meId) await useLeaderboardStore.getState().fetch(meId);
  }, [meId]);

  useEffect(() => {
    load();
  }, [load]);

  const ranked = useMemo(
    () => rankLeaderboard(rows, { meId, following, filter }),
    [rows, meId, following, filter]
  );

  return {
    ranked,
    me: ranked.find((r) => r.isMe),
    filter,
    setFilter: useLeaderboardStore.getState().setFilter,
    status,
    error,
    followingCount: following.length,
    refreshing,
    refresh: async () => {
      setRefreshing(true);
      await load();
      setRefreshing(false);
    },
    toggleFollow: (targetId: string) => {
      if (!meId) return;
      tapFeedback();
      useLeaderboardStore
        .getState()
        .toggleFollow(meId, targetId)
        .catch(() => {});
    },
  };
}
