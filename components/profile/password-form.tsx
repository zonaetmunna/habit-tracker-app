import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '~/components/ui/app-text';
import { Button } from '~/components/ui/button';
import { TextField } from '~/components/ui/text-field';
import { hasErrors, MIN_PASSWORD_LENGTH, validateNewPassword } from '~/lib/validation';
import { spacing } from '~/theme';

type PasswordFormProps = {
  onSubmit: (password: string) => Promise<void>;
  submitLabel?: string;
};

export function PasswordForm({ onSubmit, submitLabel = 'Change password' }: PasswordFormProps) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<ReturnType<typeof validateNewPassword>>({});
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  const submit = async () => {
    const found = validateNewPassword(password, confirm);
    setErrors(found);
    setResult(null);
    if (hasErrors(found)) return;
    setPending(true);
    try {
      await onSubmit(password);
      setPassword('');
      setConfirm('');
      setResult({ ok: true, text: 'Password updated.' });
    } catch (error) {
      setResult({
        ok: false,
        text: error instanceof Error ? error.message : 'Could not update the password.',
      });
    } finally {
      setPending(false);
    }
  };

  return (
    <View style={{ gap: spacing.md }}>
      <TextField
        label="New password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
        error={errors.password}
      />
      <TextField
        label="Repeat new password"
        value={confirm}
        onChangeText={setConfirm}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        error={errors.confirm}
        onSubmitEditing={submit}
      />
      {result ? (
        <AppText variant="subhead" tone={result.ok ? 'accent' : 'danger'} selectable>
          {result.text}
        </AppText>
      ) : null}
      <Button
        title={submitLabel}
        icon="lock"
        variant="secondary"
        loading={pending}
        onPress={submit}
      />
    </View>
  );
}
