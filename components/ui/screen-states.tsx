import { ActivityIndicator, View } from 'react-native';

import { AppText } from './app-text';
import { Button } from './button';
import { Icon } from './icon';

import { spacing, useColors, type IconName } from '~/theme';

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  const colors = useColors();
  return (
    <View
      accessibilityLabel={label}
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: spacing.xxl,
        gap: spacing.s12,
      }}>
      <ActivityIndicator color={colors.accent} />
    </View>
  );
}

type MessageProps = {
  icon: IconName;
  title: string;
  body?: string;
  action?: { title: string; onPress: () => void };
};

export function MessageState({ icon, title, body, action }: MessageProps) {
  const colors = useColors();
  return (
    <View
      style={{
        alignItems: 'center',
        paddingVertical: spacing.xxl,
        paddingHorizontal: spacing.lg,
        gap: spacing.s12,
      }}>
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: colors.accentSoft,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Icon name={icon} size={26} color={colors.accent} />
      </View>
      <AppText variant="headline" style={{ textAlign: 'center' }}>
        {title}
      </AppText>
      {body ? (
        <AppText
          variant="subhead"
          tone="secondary"
          selectable
          style={{ textAlign: 'center', maxWidth: 320 }}>
          {body}
        </AppText>
      ) : null}
      {action ? (
        <Button title={action.title} onPress={action.onPress} variant="secondary" size="sm" />
      ) : null}
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <MessageState
      icon="info"
      title="Something went wrong"
      body={message}
      action={{ title: 'Try again', onPress: onRetry }}
    />
  );
}
