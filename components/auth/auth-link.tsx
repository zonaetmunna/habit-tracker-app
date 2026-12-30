import { Link, type Href } from 'expo-router';
import { View } from 'react-native';

import { AppText } from '~/components/ui/app-text';
import { spacing } from '~/theme';

export function AuthLink({ prompt, label, href }: { prompt: string; label: string; href: Href }) {
  return (
    <View
      style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: spacing.xs }}>
      <AppText variant="subhead" tone="secondary">
        {prompt}
      </AppText>
      <Link href={href} replace>
        <AppText variant="subhead" tone="accent" style={{ fontWeight: '600' }}>
          {label}
        </AppText>
      </Link>
    </View>
  );
}
