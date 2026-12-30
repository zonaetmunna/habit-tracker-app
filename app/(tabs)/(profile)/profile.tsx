import { ScrollView, View } from 'react-native';

import { LevelCard } from '~/components/profile/level-card';
import { PasswordForm } from '~/components/profile/password-form';
import { TimezoneRow } from '~/components/profile/timezone-row';
import { AppText } from '~/components/ui/app-text';
import { Button } from '~/components/ui/button';
import { LoadingState } from '~/components/ui/screen-states';
import { Section } from '~/components/ui/section';
import { TextField } from '~/components/ui/text-field';
import { useProfile } from '~/hooks/use-profile';
import { timeZoneLabel } from '~/lib/timezones';
import { spacing, useColors } from '~/theme';

export default function ProfileScreen() {
  const colors = useColors();
  const p = useProfile();
  if (!p.user) return <LoadingState />;
  const user = p.user;
  const zoneDiffers = p.deviceZone !== user.timezone;

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.md, gap: spacing.lg, paddingBottom: spacing.xxl }}>
      <LevelCard
        profile={user}
        name={p.name}
        uploading={p.uploading}
        onChangePhoto={p.readOnly ? undefined : p.changePhoto}
      />
      {p.readOnly ? (
        <AppText variant="subhead" tone="tertiary" style={{ paddingHorizontal: spacing.xs }}>
          This is the shared demo account, so profile changes are turned off. Check-ins and habits
          work as normal.
        </AppText>
      ) : null}
      {p.notice ? (
        <AppText
          variant="subhead"
          tone={p.notice.ok ? 'accent' : 'danger'}
          selectable
          style={{ paddingHorizontal: spacing.xs }}>
          {p.notice.text}
        </AppText>
      ) : null}

      <Section title="Account" rows={false} footer={`Signed in as ${user.email}`}>
        <View style={{ gap: spacing.md }}>
          <TextField
            label="Name"
            value={p.fullName}
            onChangeText={p.setFullName}
            editable={!p.readOnly}
            autoComplete="name"
            maxLength={60}
            error={p.errors.fullName}
          />
          <TextField
            label="Username"
            value={p.username}
            onChangeText={p.setUsername}
            editable={!p.readOnly}
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={25}
            hint="Shown on the leaderboard when you have no name."
            error={p.errors.username}
          />
          <Button
            title="Save profile"
            disabled={!p.dirty || p.readOnly}
            loading={p.saving}
            onPress={p.saveNames}
          />
        </View>
      </Section>

      <Section
        title="Day and reminders"
        footer={`"Today" and reminder times follow this zone.${
          zoneDiffers ? ` This device is in ${timeZoneLabel(p.deviceZone)}.` : ''
        }`}>
        <TimezoneRow value={user.timezone} onChange={p.changeTimeZone} disabled={p.readOnly} />
      </Section>

      {p.readOnly ? null : (
        <Section title="Password" rows={false}>
          <PasswordForm onSubmit={p.changePassword} />
        </Section>
      )}

      <Button title="Sign out" icon="logout" variant="destructive" onPress={p.signOut} />
    </ScrollView>
  );
}
