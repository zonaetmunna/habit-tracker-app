import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';

import { AppText } from '~/components/ui/app-text';
import { Icon } from '~/components/ui/icon';
import { layout, radius, spacing, useColors } from '~/theme';

type AuthShellProps = { title: string; subtitle: string; children: ReactNode };

// Shared frame for sign in, sign up and password screens: brand mark, title, form.
export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  const colors = useColors();
  return (
    <KeyboardAvoidingView
      behavior={process.env.EXPO_OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          padding: spacing.lg,
          gap: spacing.lg,
          width: '100%',
          maxWidth: layout.maxContentWidth,
          alignSelf: 'center',
        }}>
        <View style={{ gap: spacing.s12 }}>
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: radius.lg,
              borderCurve: 'continuous',
              backgroundColor: colors.accent,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Icon name="check" size={28} color={colors.onAccent} />
          </View>
          <AppText variant="largeTitle">{title}</AppText>
          <AppText variant="body" tone="secondary">
            {subtitle}
          </AppText>
        </View>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
