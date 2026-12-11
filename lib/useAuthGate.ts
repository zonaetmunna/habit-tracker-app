import { useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';

import { useUserStore } from '~/store/userStore';

// Sends signed-out users to the login screen and signed-in users away from it.
export function useAuthGate() {
  const isLoading = useUserStore((state) => state.isLoading);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const segments = useSegments();
  const router = useRouter();
  const inAuthScreens = segments[0] === 'auth';

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated && !inAuthScreens) {
      router.replace('/auth/login');
    } else if (isAuthenticated && inAuthScreens) {
      router.replace('/');
    }
  }, [isLoading, isAuthenticated, inAuthScreens, router]);
}
