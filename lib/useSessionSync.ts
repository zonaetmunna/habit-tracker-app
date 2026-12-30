import { useEffect } from 'react';

import { registerPushToken } from '~/lib/push';
import { useHabitStore } from '~/store/habitStore';
import { useLeaderboardStore } from '~/store/leaderboardStore';
import { useStreakStore } from '~/store/streakStore';
import { useUserStore } from '~/store/userStore';

// Restores the session on launch, then for a signed-in user saves the push token
// and keeps streaks and xp live over Supabase realtime. Everything is cleaned up on
// sign out or unmount, so a second account never sees the first one's data.
export function useSessionSync() {
  const userId = useUserStore((state) => state.user?.id);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;
    useUserStore
      .getState()
      .initialize()
      .then((stop) => {
        if (cancelled) stop();
        else unsubscribe = stop;
      });
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  useEffect(() => {
    if (!userId) return;

    registerPushToken(userId).catch((error) => console.warn('push token not saved', error));
    const stopRealtime = useStreakStore
      .getState()
      .subscribe(userId, () => useUserStore.getState().refreshProfile());

    return () => {
      stopRealtime();
      useHabitStore.getState().reset();
      useStreakStore.getState().reset();
      useLeaderboardStore.getState().reset();
    };
  }, [userId]);
}
