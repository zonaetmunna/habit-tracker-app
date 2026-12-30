import { addDays, isScheduledOn, monthLabel, startOfWeek } from './date-utils';

export type CellStatus = 'done' | 'missed' | 'open' | 'rest' | 'future' | 'before';
export type HeatCell = { date: string; status: CellStatus };
export type HeatWeek = { start: string; label: string | null; days: HeatCell[] };

type HeatmapInput = {
  today: string;
  frequency: readonly string[];
  doneDates: ReadonlySet<string>;
  /** Day the habit was created; earlier days are not counted as missed. */
  createdOn?: string;
  weeks?: number;
};

function statusOf(date: string, input: HeatmapInput): CellStatus {
  if (date > input.today) return 'future';
  if (input.createdOn && date < input.createdOn) return 'before';
  if (!isScheduledOn(input.frequency, date)) return 'rest';
  if (input.doneDates.has(date)) return 'done';
  // Today is still open until the day ends, like in the streak view.
  return date === input.today ? 'open' : 'missed';
}

/** Monday-first week columns ending with the week that holds `today`. */
export function buildHeatmap(input: HeatmapInput): HeatWeek[] {
  const weeks = input.weeks ?? 12;
  const firstMonday = addDays(startOfWeek(input.today), -7 * (weeks - 1));
  const result: HeatWeek[] = [];
  let lastMonth: string | null = null;

  for (let w = 0; w < weeks; w++) {
    const start = addDays(firstMonday, w * 7);
    const days = Array.from({ length: 7 }, (_, d) => {
      const date = addDays(start, d);
      return { date, status: statusOf(date, input) };
    });
    const month = monthLabel(start);
    result.push({ start, label: month !== lastMonth ? month : null, days });
    lastMonth = month;
  }
  return result;
}

export type CompletionStats = { done: number; scheduled: number; rate: number };

/** Done share of the scheduled days that are over; today and days before the habit existed don't count. */
export function completionStats(weeks: HeatWeek[]): CompletionStats {
  let done = 0;
  let missed = 0;
  for (const week of weeks) {
    for (const cell of week.days) {
      if (cell.status === 'done') done++;
      else if (cell.status === 'missed') missed++;
    }
  }
  const scheduled = done + missed;
  return { done, scheduled, rate: scheduled === 0 ? 0 : done / scheduled };
}

/** First day shown by a heatmap of `weeks` weeks, for fetching just enough history. */
export function heatmapStart(today: string, weeks = 12): string {
  return addDays(startOfWeek(today), -7 * (weeks - 1));
}
