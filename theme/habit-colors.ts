import { useColorScheme } from 'react-native';

// Muted tints that tell habits apart in lists. They only colour the small icon badge,
// so the accent stays the one strong colour on screen. Keys are stored in habits.color.
const tints = {
  green: { light: ['#2F7D5B', '#E1EFE6'], dark: ['#5DBB8A', '#1E3328'] },
  blue: { light: ['#3E6A9E', '#E2EAF4'], dark: ['#7FA8DA', '#1E2A3A'] },
  teal: { light: ['#2D7C80', '#DFF0F0'], dark: ['#64B8BC', '#1A3133'] },
  amber: { light: ['#A86A1C', '#F5EADB'], dark: ['#E0A65C', '#352919'] },
  rose: { light: ['#A8485A', '#F5E1E5'], dark: ['#E08597', '#3A1F25'] },
  violet: { light: ['#6B559E', '#ECE7F5'], dark: ['#A894DA', '#2A2338'] },
} as const;

export type HabitColor = keyof typeof tints;
export const HABIT_COLORS = Object.keys(tints) as HabitColor[];

export function habitColor(value: string | null | undefined): HabitColor {
  return value && value in tints ? (value as HabitColor) : 'green';
}

export function useHabitTint(value: string | null | undefined) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const [fg, bg] = tints[habitColor(value)][scheme];
  return { fg, bg };
}
