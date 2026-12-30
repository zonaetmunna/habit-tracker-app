import type { Palette } from '~/theme';

// Header look shared by every stack: large titles on iOS, flat headers elsewhere.
export function stackOptions(colors: Palette) {
  return {
    headerLargeTitleEnabled: process.env.EXPO_OS === 'ios',
    headerShadowVisible: false,
    headerLargeTitleShadowVisible: false,
    headerStyle: { backgroundColor: colors.background },
    headerLargeStyle: { backgroundColor: colors.background },
    headerTitleStyle: { color: colors.text },
    headerTintColor: colors.accent,
    headerBackButtonDisplayMode: 'minimal' as const,
    contentStyle: { backgroundColor: colors.background },
  };
}
