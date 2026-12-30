import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { CheckButton } from '~/components/habits/check-button';
import { HabitHeader } from '~/components/habits/habit-header';
import { Heatmap } from '~/components/habits/heatmap';
import { HeaderButton } from '~/components/navigation/header-button';
import { AppText } from '~/components/ui/app-text';
import { Button } from '~/components/ui/button';
import { LoadingState, MessageState } from '~/components/ui/screen-states';
import { Section } from '~/components/ui/section';
import { Stat } from '~/components/ui/stat';
import { useHabitDetail } from '~/hooks/use-habit-detail';
import { spacing, useColors } from '~/theme';

export default function HabitDetailScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const d = useHabitDetail(id);

  if (!d.habit) {
    return d.loading ? (
      <LoadingState />
    ) : (
      <MessageState
        icon="info"
        title="Habit not found"
        body="It may have been archived on another device."
      />
    );
  }
  const habit = d.habit;
  const edit = () => router.push({ pathname: '/habit-form', params: { id: habit.id } });

  return (
    <>
      <Stack.Screen
        options={{
          title: '',
          headerRight: () => <HeaderButton icon="edit" label="Edit habit" onPress={edit} />,
        }}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={{
          padding: spacing.md,
          gap: spacing.lg,
          paddingBottom: spacing.xxl,
        }}>
        <HabitHeader habit={habit} />
        <Section rows={false}>
          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            <Stat
              label="Current streak"
              value={String(d.currentStreak)}
              icon="flame"
              iconColor={colors.streak}
            />
            <Stat label="Best streak" value={String(d.bestStreak)} />
            <Stat
              label="Done, 12 weeks"
              value={d.stats && d.stats.scheduled > 0 ? `${Math.round(d.stats.rate * 100)}%` : '–'}
            />
          </View>
        </Section>
        {d.scheduledToday ? (
          <Section>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                padding: spacing.md,
                gap: spacing.s12,
              }}>
              <View style={{ flex: 1, gap: spacing.xxs }}>
                <AppText variant="headline">{d.doneToday ? 'Done today' : 'Due today'}</AppText>
                <AppText variant="subhead" tone="tertiary">
                  {d.doneToday ? '+10 XP earned' : 'Check in to keep the streak going'}
                </AppText>
              </View>
              <CheckButton done={d.doneToday} title={habit.title} onToggle={d.toggleToday} />
            </View>
          </Section>
        ) : null}
        <Section
          title="Last 12 weeks"
          rows={false}
          footer={
            d.stats
              ? `${d.stats.done} of ${d.stats.scheduled} scheduled days done. Streaks only count scheduled days.`
              : undefined
          }>
          {d.weeks ? <Heatmap weeks={d.weeks} /> : <LoadingState />}
        </Section>
        <Button
          title="Archive habit"
          icon="archive"
          variant="destructive"
          loading={d.archiving}
          onPress={d.archive}
        />
      </ScrollView>
    </>
  );
}
