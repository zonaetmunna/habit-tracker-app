import { useWindowDimensions, View } from 'react-native';

import { AppText } from '~/components/ui/app-text';
import { formatDayLong } from '~/lib/date-utils';
import type { CellStatus, HeatWeek } from '~/lib/heatmap';
import { layout, radius, spacing, useColors, type Palette } from '~/theme';

const GAP = 4;
// Screen and section padding plus the weekday label column.
const CHROME = spacing.md * 4 + 16;
const ROW_LABELS = ['M', '', 'W', '', 'F', '', 'S'];

const STATUS_TEXT: Record<CellStatus, string> = {
  done: 'done',
  missed: 'missed',
  open: 'not checked in yet',
  rest: 'not scheduled',
  future: 'upcoming',
  before: 'before the habit started',
};

function cellStyle(colors: Palette, status: CellStatus) {
  switch (status) {
    case 'done':
      return { backgroundColor: colors.accent };
    case 'missed':
      return { backgroundColor: colors.heatMissed };
    case 'open':
      return { backgroundColor: colors.heatEmpty, borderWidth: 1.5, borderColor: colors.accent };
    case 'rest':
      return { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.heatEmpty };
    default:
      return { backgroundColor: 'transparent' };
  }
}

export function Heatmap({ weeks }: { weeks: HeatWeek[] }) {
  const colors = useColors();
  const { width } = useWindowDimensions();
  const available = Math.min(width, layout.maxContentWidth) - CHROME;
  const cellSize = Math.max(12, Math.min(22, Math.floor(available / weeks.length) - GAP));
  return (
    <View style={{ gap: spacing.s12 }}>
      <View style={{ flexDirection: 'row', gap: GAP }}>
        <View style={{ gap: GAP, paddingTop: 16, marginRight: 2 }}>
          {ROW_LABELS.map((label, i) => (
            <AppText
              key={i}
              variant="caption"
              tone="tertiary"
              style={{ height: cellSize, lineHeight: cellSize, width: 12 }}>
              {label}
            </AppText>
          ))}
        </View>
        {weeks.map((week) => (
          <View
            key={week.start}
            style={{ gap: GAP, flex: 1, maxWidth: cellSize + 8, alignItems: 'center' }}>
            <AppText
              variant="caption"
              tone="tertiary"
              numberOfLines={1}
              style={{ height: 12, fontSize: 10 }}>
              {week.label ?? ''}
            </AppText>
            {week.days.map((cell) => (
              <View
                key={cell.date}
                accessible
                accessibilityLabel={`${formatDayLong(cell.date)}: ${STATUS_TEXT[cell.status]}`}
                style={[
                  {
                    width: cellSize,
                    height: cellSize,
                    borderRadius: radius.xs,
                    borderCurve: 'continuous',
                  },
                  cellStyle(colors, cell.status),
                ]}
              />
            ))}
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
        {(['done', 'missed', 'rest'] as const).map((status) => (
          <View
            key={status}
            style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs + 2 }}>
            <View style={[{ width: 12, height: 12, borderRadius: 3 }, cellStyle(colors, status)]} />
            <AppText variant="caption" tone="tertiary">
              {status === 'rest'
                ? 'Day off'
                : STATUS_TEXT[status][0].toUpperCase() + STATUS_TEXT[status].slice(1)}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}
