import { View } from 'react-native';

import { AppText } from '~/components/ui/app-text';
import { Icon } from '~/components/ui/icon';
import { spacing, useColors } from '~/theme';

type StreakLabelProps = { days: number; best: number; daily: boolean };

function label({ days, best, daily }: StreakLabelProps) {
  if (days === 0) return best > 0 ? `Best was ${best}. Start again today` : 'No streak yet';
  // Streaks count scheduled days, so a Mon/Wed/Sat habit reads "5 in a row", not "5 days".
  return daily ? `${days} day${days === 1 ? '' : 's'}` : `${days} in a row`;
}

export function StreakLabel(props: StreakLabelProps) {
  const { days } = props;
  const colors = useColors();
  const active = days > 0;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xxs + 1 }}>
      <Icon name="flame" size={13} color={active ? colors.streak : colors.textTertiary} />
      <AppText
        variant="subhead"
        tone={active ? 'secondary' : 'tertiary'}
        style={{ fontVariant: ['tabular-nums'] }}>
        {label(props)}
      </AppText>
    </View>
  );
}
