import { useState } from 'react';
import { View } from 'react-native';

import { AuthLink } from '~/components/auth/auth-link';
import { AuthShell } from '~/components/auth/auth-shell';
import { AppText } from '~/components/ui/app-text';
import { Button } from '~/components/ui/button';
import { TextField } from '~/components/ui/text-field';
import {
  hasErrors,
  MIN_PASSWORD_LENGTH,
  validateEmail,
  validateFullName,
  validateNewPassword,
} from '~/lib/validation';
import { useUserStore } from '~/store/userStore';
import { spacing } from '~/theme';

export default function RegisterScreen() {
  const register = useUserStore((s) => s.register);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  const submit = async () => {
    const found = {
      name: validateFullName(name),
      email: validateEmail(email),
      ...validateNewPassword(password, confirm),
    };
    setErrors(found);
    setResult(null);
    if (hasErrors(found)) return;
    setPending(true);
    try {
      // With email confirmation off the session starts at once and the guard opens Today.
      const needsConfirmation = await register(email, password, name);
      if (needsConfirmation) {
        setResult({
          ok: true,
          text: `Almost there: open the link we sent to ${email.trim()}, then sign in.`,
        });
      }
    } catch (error) {
      setResult({ ok: false, text: error instanceof Error ? error.message : 'Sign up failed.' });
    } finally {
      setPending(false);
    }
  };

  return (
    <AuthShell
      title="Create an account"
      subtitle="Build habits on your own schedule and keep your streaks.">
      <View style={{ gap: spacing.md }}>
        <TextField
          label="Name"
          value={name}
          onChangeText={setName}
          autoComplete="name"
          error={errors.name}
        />
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          error={errors.email}
        />
        <TextField
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="new-password"
          textContentType="newPassword"
          hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
          error={errors.password}
        />
        <TextField
          label="Repeat password"
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
          autoComplete="new-password"
          onSubmitEditing={submit}
          error={errors.confirm}
        />
        {result ? (
          <AppText variant="subhead" tone={result.ok ? 'accent' : 'danger'} selectable>
            {result.text}
          </AppText>
        ) : null}
        <Button title="Create account" size="lg" loading={pending} onPress={submit} />
      </View>
      <AuthLink prompt="Already have an account?" label="Sign in" href="/auth/login" />
    </AuthShell>
  );
}
