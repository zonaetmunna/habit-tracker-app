import { ActivityIndicator, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from './app-text';
import { Icon } from './icon';

import { layout, radius, spacing, useColors, type IconName, type Palette } from '~/theme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'destructive';
type Size = 'sm' | 'md' | 'lg';

const look = (colors: Palette, variant: Variant) =>
  ({
    primary: { bg: colors.accent, fg: colors.onAccent },
    secondary: { bg: colors.accentSoft, fg: colors.accent },
    ghost: { bg: 'transparent', fg: colors.accent },
    destructive: { bg: colors.dangerSoft, fg: colors.danger },
  })[variant];

const sizes = {
  sm: { paddingVertical: spacing.xs + 2, paddingHorizontal: spacing.s12, minHeight: 34 },
  md: { paddingVertical: spacing.s12, paddingHorizontal: spacing.md, minHeight: layout.minTouch },
  lg: { paddingVertical: spacing.md, paddingHorizontal: spacing.lg, minHeight: 52 },
} as const;

type ButtonProps = {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  loading,
  disabled,
  accessibilityHint,
  style,
}: ButtonProps) {
  const colors = useColors();
  const { bg, fg } = look(colors, variant);
  const inactive = !!(disabled || loading);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      aria-disabled={inactive}
      aria-busy={!!loading}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        {
          backgroundColor: bg,
          borderRadius: radius.md,
          borderCurve: 'continuous',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.45 : pressed ? 0.75 : 1,
          ...sizes[size],
        },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          {icon ? <Icon name={icon} size={size === 'sm' ? 15 : 18} color={fg} /> : null}
          <AppText variant={size === 'sm' ? 'callout' : 'headline'} style={{ color: fg }}>
            {title}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}
