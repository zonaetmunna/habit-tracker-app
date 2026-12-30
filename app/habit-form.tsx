import { router, Stack, useLocalSearchParams } from 'expo-router';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';

import { LookPicker } from '~/components/habits/look-picker';
import { ReminderField } from '~/components/habits/reminder-field';
import { WeekdayPicker } from '~/components/habits/weekday-picker';
import { HeaderButton } from '~/components/navigation/header-button';
import { Banner } from '~/components/ui/banner';
import { Button } from '~/components/ui/button';
import { MessageState } from '~/components/ui/screen-states';
import { Section } from '~/components/ui/section';
import { TextField } from '~/components/ui/text-field';
import { useHabitForm } from '~/hooks/use-habit-form';
import { spacing, useColors } from '~/theme';

export default function HabitFormScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const form = useHabitForm(id);
  const { values, set, errors } = form;

  const header = (
    <Stack.Screen
      options={{
        title: form.isEdit ? 'Edit habit' : 'New habit',
        headerLeft: () => <HeaderButton icon="close" label="Close" onPress={() => router.back()} />,
      }}
    />
  );

  if (form.missing) {
    return (
      <>
        {header}
        <MessageState
          icon="info"
          title="Habit not found"
          body="It may have been archived on another device."
        />
      </>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={process.env.EXPO_OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: colors.background }}>
      {header}
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: spacing.md,
          gap: spacing.lg,
          paddingBottom: spacing.xxl,
        }}>
        <Section rows={false}>
          <View style={{ gap: spacing.md }}>
            <TextField
              label="Habit"
              value={values.title}
              onChangeText={(text) => set('title', text)}
              placeholder="Read 10 pages"
              maxLength={100}
              returnKeyType="next"
              error={errors.title}
            />
            <TextField
              label="Why or how (optional)"
              value={values.description}
              onChangeText={(text) => set('description', text)}
              placeholder="After Isha, phone in the other room"
              maxLength={280}
              multiline
              error={errors.description}
            />
          </View>
        </Section>
        <Section title="Schedule">
          <WeekdayPicker
            value={values.frequency}
            onChange={(days) => set('frequency', days)}
            error={errors.frequency}
          />
        </Section>
        <Section title="Reminder">
          <ReminderField
            enabled={values.reminderOn}
            minutes={values.reminderMinutes}
            onToggle={(on) => set('reminderOn', on)}
            onChangeTime={(minutes) => set('reminderMinutes', minutes)}
            error={errors.reminder}
          />
        </Section>
        <Section title="Look">
          <LookPicker
            icon={values.icon}
            color={values.color}
            onChangeIcon={(icon) => set('icon', icon)}
            onChangeColor={(color) => set('color', color)}
          />
        </Section>
        {form.saveError ? (
          <Banner message={form.saveError} onDismiss={form.clearSaveError} />
        ) : null}
        <Button
          title={form.isEdit ? 'Save changes' : 'Add habit'}
          size="lg"
          loading={form.saving}
          onPress={form.save}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
