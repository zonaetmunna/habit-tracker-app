import { Text, type TextProps } from 'react-native';

import { type, useColors, type Palette } from '~/theme';

type Tone = 'primary' | 'secondary' | 'tertiary' | 'accent' | 'danger' | 'onAccent';

const toneColor = (colors: Palette, tone: Tone) =>
  ({
    primary: colors.text,
    secondary: colors.textSecondary,
    tertiary: colors.textTertiary,
    accent: colors.accent,
    danger: colors.danger,
    onAccent: colors.onAccent,
  })[tone];

export type AppTextProps = TextProps & { variant?: keyof typeof type; tone?: Tone };

export function AppText({ variant = 'body', tone = 'primary', style, ...props }: AppTextProps) {
  const colors = useColors();
  return <Text style={[type[variant], { color: toneColor(colors, tone) }, style]} {...props} />;
}
