import 'expo-dev-client';

import { Stack } from 'expo-router';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router/react-navigation';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';

import { stackOptions } from '~/components/navigation/stack-options';
import { WebFrame } from '~/components/navigation/web-frame';
import { Splash } from '~/components/ui/splash';
import { useSessionSync } from '~/lib/useSessionSync';
import { useUserStore } from '~/store/userStore';
import { palettes } from '~/theme';

export { ErrorBoundary } from 'expo-router';

export default function RootLayout() {
  useSessionSync();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = palettes[scheme];
  const isLoading = useUserStore((state) => state.isLoading);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);

  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.accent,
      background: colors.background,
      card: colors.background,
      text: colors.text,
      border: colors.separator,
    },
  };

  return (
    <ThemeProvider value={navTheme}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <WebFrame>
        {isLoading ? (
          <Splash />
        ) : (
          <Stack screenOptions={stackOptions(colors)}>
            <Stack.Protected guard={isAuthenticated}>
              <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Back' }} />
              <Stack.Screen
                name="habit/[id]"
                options={{ title: '', headerLargeTitleEnabled: false }}
              />
              <Stack.Screen
                name="habit-form"
                options={{ presentation: 'modal', headerLargeTitleEnabled: false }}
              />
            </Stack.Protected>
            <Stack.Protected guard={!isAuthenticated}>
              <Stack.Screen name="auth" options={{ headerShown: false }} />
            </Stack.Protected>
            <Stack.Screen
              name="reset-password"
              options={{ title: 'Set a new password', headerLargeTitleEnabled: false }}
            />
            <Stack.Screen name="+not-found" options={{ title: 'Not found' }} />
          </Stack>
        )}
      </WebFrame>
    </ThemeProvider>
  );
}
