import { useState } from 'react';
import { View } from 'react-native';

import { AuthLink } from '~/components/auth/auth-link';
import { AuthShell } from '~/components/auth/auth-shell';
import { AppText } from '~/components/ui/app-text';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import { TextField } from '~/components/ui/text-field';
import { resetPassword } from '~/lib/auth-utils';
import { validateEmail } from '~/lib/validation';
import { radius, spacing, useColors } from '~/theme';

export default function ForgotPasswordScreen() {
  const colors = useColors();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [pending, setPending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const submit = async () => {
    const found = validateEmail(email);
    setError(found);
    if (found) return;
    setPending(true);
    try {
      await resetPassword(email.trim());
      setSentTo(email.trim());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not send the email. Try again.');
    } finally {
      setPending(false);
    }
  };

  return (
    <AuthShell title="Reset your password" subtitle="We'll email you a link to set a new password.">
      {sentTo ? (
        <View
          style={{
            backgroundColor: colors.accentSoft,
            borderRadius: radius.lg,
            borderCurve: 'continuous',
            padding: spacing.md,
            gap: spacing.sm,
          }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Icon name="mail" size={18} color={colors.accent} />
            <AppText variant="headline" tone="accent">
              Check your email
            </AppText>
          </View>
          <AppText variant="subhead" tone="secondary" selectable>
            If {sentTo} has an account, a reset link is on its way. Open it on this device: it
            brings you back here to choose a new password. The link works once and expires after an
            hour.
          </AppText>
        </View>
      ) : (
        <View style={{ gap: spacing.md }}>
          <TextField
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            onSubmitEditing={submit}
            error={error}
          />
          <Button title="Send reset link" size="lg" loading={pending} onPress={submit} />
        </View>
      )}
      <AuthLink prompt="Remembered it?" label="Back to sign in" href="/auth/login" />
    </AuthShell>
  );
}
