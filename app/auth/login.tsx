import { Link } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AuthLink } from '~/components/auth/auth-link';
import { AuthShell } from '~/components/auth/auth-shell';
import { DemoCard } from '~/components/auth/demo-card';
import { AppText } from '~/components/ui/app-text';
import { Button } from '~/components/ui/button';
import { TextField } from '~/components/ui/text-field';
import { DEMO_ACCOUNT, isDemoLoginEnabled } from '~/lib/demo';
import { hasErrors, validateSignIn } from '~/lib/validation';
import { useUserStore } from '~/store/userStore';
import { spacing } from '~/theme';

export default function LoginScreen() {
  const login = useUserStore((s) => s.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<ReturnType<typeof validateSignIn>>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [pending, setPending] = useState<'form' | 'demo' | null>(null);

  // The root layout's guard moves to Today once the session is in.
  const signIn = async (mail: string, pass: string, source: 'form' | 'demo') => {
    setFailure(null);
    setPending(source);
    try {
      await login(mail, pass);
    } catch (error) {
      setFailure(
        error instanceof Error ? error.message : 'Check your email and password and try again.'
      );
      setPending(null);
    }
  };

  const submit = () => {
    const found = validateSignIn(email, password);
    setErrors(found);
    if (!hasErrors(found)) signIn(email, password, 'form');
  };

  const useDemo = () => {
    setEmail(DEMO_ACCOUNT.email);
    setPassword(DEMO_ACCOUNT.password);
    signIn(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password, 'demo');
  };

  return (
    <AuthShell title="Welcome back" subtitle="Small daily check-ins, counted honestly.">
      {isDemoLoginEnabled() ? <DemoCard onUse={useDemo} loading={pending === 'demo'} /> : null}
      <View style={{ gap: spacing.md }}>
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          error={errors.email}
        />
        <TextField
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="current-password"
          textContentType="password"
          onSubmitEditing={submit}
          error={errors.password}
        />
        <Link href="/auth/forgot-password" style={{ alignSelf: 'flex-end' }}>
          <AppText variant="subhead" tone="accent">
            Forgot password?
          </AppText>
        </Link>
        {failure ? (
          <AppText variant="subhead" tone="danger" selectable>
            {failure}
          </AppText>
        ) : null}
        <Button
          title="Sign in"
          size="lg"
          loading={pending === 'form'}
          disabled={!!pending}
          onPress={submit}
        />
      </View>
      <AuthLink prompt="New here?" label="Create an account" href="/auth/register" />
    </AuthShell>
  );
}
