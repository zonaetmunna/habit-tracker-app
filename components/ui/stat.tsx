import { View } from 'react-native';

import { AppText } from './app-text';
import { Icon } from './icon';

import { spacing, useColors, type IconName } from '~/theme';

type StatProps = { label: string; value: string; icon?: IconName; iconColor?: string };

export function Stat({ label, value, icon, iconColor }: StatProps) {
  const colors = useColors();
  return (
    <View
      style={{ flex: 1, gap: spacing.xxs }}
      accessible
      accessibilityLabel={`${label}: ${value}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
        {icon ? <Icon name={icon} size={18} color={iconColor ?? colors.accent} /> : null}
        <AppText variant="stat" selectable>
          {value}
        </AppText>
      </View>
      <AppText variant="caption" tone="tertiary">
        {label}
      </AppText>
    </View>
  );
}
