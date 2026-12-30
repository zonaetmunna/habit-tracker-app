import { useColorScheme } from 'react-native';

// One accent (moss green) on warm, quiet neutrals. `streak` is used only for the flame icon.
// The app looks the same on iOS, Android and web, so colors are explicit light/dark pairs.
const light = {
  background: '#F6F5F1',
  surface: '#FFFFFF',
  surfaceMuted: '#EDECE6',
  text: '#1B1D1A',
  textSecondary: '#5C625B',
  textTertiary: '#8C918A',
  separator: '#E2E1DA',
  accent: '#2F7D5B',
  accentSoft: '#E1EFE6',
  onAccent: '#FFFFFF',
  streak: '#D9822B',
  danger: '#B93D2B',
  dangerSoft: '#F6E3DF',
  heatEmpty: '#E7E6DF',
  heatMissed: '#F0DCD5',
  outerWeb: '#ECEAE3',
} as const;

const dark: Record<keyof typeof light, string> = {
  background: '#111412',
  surface: '#1A1E1B',
  surfaceMuted: '#242925',
  text: '#ECEFEA',
  textSecondary: '#A5ACA4',
  textTertiary: '#737A72',
  separator: '#2C322D',
  accent: '#5DBB8A',
  accentSoft: '#1E3328',
  onAccent: '#0C1A12',
  streak: '#F0A04B',
  danger: '#F07A63',
  dangerSoft: '#3A221D',
  heatEmpty: '#252A26',
  heatMissed: '#3A2723',
  outerWeb: '#0B0D0C',
};

export type Palette = Record<keyof typeof light, string>;

export const palettes: { light: Palette; dark: Palette } = { light, dark };

export function useColors(): Palette {
  return useColorScheme() === 'dark' ? palettes.dark : palettes.light;
}
