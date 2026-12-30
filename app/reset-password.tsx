import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView } from 'react-native';

import { PasswordForm } from '~/components/profile/password-form';
import { AppText } from '~/components/ui/app-text';
import { Button } from '~/components/ui/button';
import { LoadingState, MessageState } from '~/components/ui/screen-states';
import { Section } from '~/components/ui/section';
import { usePasswordRecovery } from '~/hooks/use-password-recovery';
import { useUserStore } from '~/store/userStore';
import { layout, spacing, useColors } from '~/theme';

// Where the reset email lands, on web (/reset-password) and in the app (habit-tracker://reset-password).
export default function ResetPasswordScreen() {
  const colors = useColors();
  const { state, message } = usePasswordRecovery();
  const [done, setDone] = useState(false);

  const save = async (password: string) => {
    await useUserStore.getState().changePassword(password);
    useUserStore.getState().finishRecovery();
    setDone(true);
  };

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{
        padding: spacing.md,
        gap: spacing.lg,
        width: '100%',
        maxWidth: layout.maxContentWidth,
        alignSelf: 'center',
      }}>
      {state === 'checking' ? (
        <LoadingState label="Checking your reset link" />
      ) : state === 'invalid' ? (
        <MessageState
          icon="info"
          title="This link no longer works"
          body={`${message ?? 'The link is invalid or has expired.'} Ask for a new one from the sign-in screen.`}
          action={{
            title: 'Request a new link',
            onPress: () => router.replace('/auth/forgot-password'),
          }}
        />
      ) : done ? (
        <MessageState
          icon="check"
          title="Password updated"
          body="You're signed in with your new password."
          action={{ title: 'Go to today', onPress: () => router.replace('/') }}
        />
      ) : (
        <>
          <AppText variant="body" tone="secondary">
            Choose a new password for your account.
          </AppText>
          <Section rows={false}>
            <PasswordForm onSubmit={save} submitLabel="Save new password" />
          </Section>
          <Button title="Cancel" variant="ghost" onPress={() => router.replace('/')} />
        </>
      )}
    </ScrollView>
  );
}
