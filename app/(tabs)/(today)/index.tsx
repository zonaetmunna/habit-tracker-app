import { router } from 'expo-router';
import { RefreshControl, ScrollView } from 'react-native';

import { CheckInRow } from '~/components/habits/check-in-row';
import { TodaySummary } from '~/components/habits/today-summary';
import { Banner } from '~/components/ui/banner';
import { ErrorState, LoadingState, MessageState } from '~/components/ui/screen-states';
import { Section } from '~/components/ui/section';
import { useToday } from '~/hooks/use-today';
import { spacing, useColors } from '~/theme';

export default function TodayScreen() {
  const colors = useColors();
  const t = useToday();
  const firstLoad = t.status === 'idle' || t.status === 'loading';

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.md, gap: spacing.lg, paddingBottom: spacing.xxl }}
      refreshControl={
        <RefreshControl refreshing={t.refreshing} onRefresh={t.refresh} tintColor={colors.accent} />
      }>
      {t.error && t.status === 'ready' ? (
        <Banner message={t.error} onDismiss={t.clearError} />
      ) : null}
      <TodaySummary
        today={t.today}
        done={t.doneCount}
        total={t.scheduled.length}
        xp={t.user?.xp ?? 0}
        bestStreak={t.bestStreak}
        hasHabits={t.hasHabits}
      />
      {firstLoad ? (
        <LoadingState />
      ) : t.status === 'error' ? (
        <ErrorState message={t.error ?? 'Could not load your habits.'} onRetry={t.refresh} />
      ) : !t.hasHabits ? (
        <MessageState
          icon="sparkles"
          title="Start with one small habit"
          body="Two minutes a day beats an hour once a week. Add a habit and check in here every day."
          action={{ title: 'Add a habit', onPress: () => router.push('/habit-form') }}
        />
      ) : t.scheduled.length === 0 ? (
        <MessageState
          icon="moon"
          title="Nothing scheduled today"
          body="Rest days don't break a streak. Your habits are back on their next scheduled day."
        />
      ) : (
        <Section
          title="Scheduled today"
          footer={
            t.restCount > 0
              ? `${t.restCount} more habit${t.restCount === 1 ? '' : 's'} rest today.`
              : undefined
          }>
          {t.scheduled.map((habit) => (
            <CheckInRow
              key={habit.id}
              habit={habit}
              done={t.isDone(habit.id)}
              streak={t.streakOf(habit.id)}
              best={t.bestOf(habit.id)}
              onToggle={(done) => t.toggle(habit.id, done)}
            />
          ))}
        </Section>
      )}
    </ScrollView>
  );
}
