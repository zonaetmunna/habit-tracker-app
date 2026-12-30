import { View } from 'react-native';

import { AppText } from '~/components/ui/app-text';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import { DEMO_ACCOUNT } from '~/lib/demo';
import { radius, spacing, useColors } from '~/theme';

type DemoCardProps = { onUse: () => void; loading: boolean };

export function DemoCard({ onUse, loading }: DemoCardProps) {
  const colors = useColors();
  return (
    <View
      style={{
        backgroundColor: colors.accentSoft,
        borderRadius: radius.lg,
        borderCurve: 'continuous',
        padding: spacing.md,
        gap: spacing.s12,
      }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <Icon name="sparkles" size={18} color={colors.accent} />
        <AppText variant="headline" tone="accent">
          Try the demo
        </AppText>
      </View>
      <AppText variant="subhead" tone="secondary">
        Tanvir in Dhaka has 75 days of history: live streaks, one broken streak, XP and a
        leaderboard with friends in Toronto and London.
      </AppText>
      <View style={{ gap: spacing.xxs }}>
        <AppText variant="subhead" selectable>
          Email: {DEMO_ACCOUNT.email}
        </AppText>
        <AppText variant="subhead" selectable>
          Password: {DEMO_ACCOUNT.password}
        </AppText>
      </View>
      <Button title="Use demo account" icon="sparkles" loading={loading} onPress={onUse} />
    </View>
  );
}
