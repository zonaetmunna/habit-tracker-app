import { View } from 'react-native';

import { AppText } from '~/components/ui/app-text';
import { ProgressBar } from '~/components/ui/progress-bar';
import { Stat } from '~/components/ui/stat';
import { formatDayLong } from '~/lib/date-utils';
import { compactNumber, levelProgress } from '~/lib/levels';
import { radius, shadows, spacing, useColors } from '~/theme';

type TodaySummaryProps = {
  today: string;
  done: number;
  total: number;
  xp: number;
  bestStreak: number;
  hasHabits: boolean;
};

function encouragement(done: number, total: number, hasHabits: boolean) {
  if (!hasHabits) return 'Your first habit shows up here.';
  if (total === 0) return 'A rest day. Nothing is scheduled.';
  if (done === total) return 'All done for today. Nicely kept.';
  if (done === 0) return 'One check-in gets the day going.';
  const left = total - done;
  return `${left} to go. Keep the chain going.`;
}

export function TodaySummary({ today, done, total, xp, bestStreak, hasHabits }: TodaySummaryProps) {
  const colors = useColors();
  const level = levelProgress(xp);
  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderCurve: 'continuous',
        boxShadow: shadows.card,
        padding: spacing.md,
        gap: spacing.md,
      }}>
      <View style={{ gap: spacing.xs }}>
        <AppText variant="subhead" tone="tertiary">
          {formatDayLong(today)}
        </AppText>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm }}>
          <AppText variant="largeTitle" style={{ fontVariant: ['tabular-nums'] }}>
            {done}/{total}
          </AppText>
          <AppText variant="callout" tone="secondary">
            done today
          </AppText>
        </View>
        <ProgressBar value={total === 0 ? 0 : done / total} />
        <AppText variant="subhead" tone="secondary">
          {encouragement(done, total, hasHabits)}
        </AppText>
      </View>
      <View style={{ height: 1, backgroundColor: colors.separator }} />
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <Stat
          label="Best streak"
          value={String(bestStreak)}
          icon="flame"
          iconColor={colors.streak}
        />
        <Stat label={`Level ${level.level}`} value={compactNumber(xp)} icon="star" />
        <Stat label="XP to next level" value={String(level.toNext)} />
      </View>
    </View>
  );
}
