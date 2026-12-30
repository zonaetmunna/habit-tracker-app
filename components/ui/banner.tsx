import { Pressable, View } from 'react-native';

import { AppText } from './app-text';
import { Icon } from './icon';

import { radius, spacing, useColors } from '~/theme';

// Inline error that does not replace the content, e.g. a failed check-in.
export function Banner({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="alert"
      accessibilityHint="Tap to dismiss"
      onPress={onDismiss}
      style={{
        flexDirection: 'row',
        gap: spacing.sm,
        alignItems: 'center',
        backgroundColor: colors.dangerSoft,
        borderRadius: radius.md,
        borderCurve: 'continuous',
        padding: spacing.s12,
      }}>
      <Icon name="info" size={16} color={colors.danger} />
      <View style={{ flex: 1 }}>
        <AppText variant="subhead" tone="danger" selectable>
          {message}
        </AppText>
      </View>
    </Pressable>
  );
}
