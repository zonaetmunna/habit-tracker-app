import type { TextStyle } from 'react-native';

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  // Recurring in-between steps on the 4-point grid.
  s12: 12,
  s20: 20,
} as const;

export const radius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 18,
  full: 9999,
} as const;

// Sizes follow the Apple text styles; colors are applied by AppText from the palette.
export const type = {
  largeTitle: { fontSize: 32, fontWeight: '700', letterSpacing: -0.4 },
  title: { fontSize: 22, fontWeight: '700', letterSpacing: -0.2 },
  headline: { fontSize: 17, fontWeight: '600' },
  body: { fontSize: 16, fontWeight: '400' },
  callout: { fontSize: 15, fontWeight: '500' },
  subhead: { fontSize: 14, fontWeight: '400' },
  caption: { fontSize: 12, fontWeight: '500' },
  stat: { fontSize: 28, fontWeight: '700', fontVariant: ['tabular-nums'] },
} as const satisfies Record<string, TextStyle>;

export const shadows = {
  card: '0 1px 2px rgba(20, 30, 20, 0.06)',
  raised: '0 6px 18px rgba(20, 30, 20, 0.10)',
} as const;

export const layout = {
  // The web demo is centred at phone/tablet width instead of stretching across a desktop.
  maxContentWidth: 560,
  hitSlop: 8,
  minTouch: 44,
} as const;
