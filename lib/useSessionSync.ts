import { useEffect } from 'react';

import { registerPushToken } from '~/lib/push';
import { useStreakStore } from '~/store/streakStore';
import { useUserStore } from '~/store/userStore';

// Restores the session on launch, then for a signed-in user saves the push token
// and keeps streaks live over Supabase realtime.
export function useSessionSync() {
  const userId = useUserStore((state) => state.user?.id);

  useEffect(() => {
    useUserStore.getState().initialize();
  }, []);

  useEffect(() => {
    if (!userId) return;

    registerPushToken(userId).catch((error) => console.warn('push token not saved', error));
    return useStreakStore.getState().subscribe(userId);
  }, [userId]);
}
