import { buildHeatmap, completionStats, heatmapStart } from '../heatmap';

const EVERY_DAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const today = '2026-12-30'; // a Wednesday

const statusOn = (weeks: ReturnType<typeof buildHeatmap>, date: string) =>
  weeks.flatMap((w) => w.days).find((c) => c.date === date)?.status;

describe('buildHeatmap', () => {
  it('returns Monday-first weeks ending with the current week', () => {
    const weeks = buildHeatmap({ today, frequency: EVERY_DAY, doneDates: new Set() });
    expect(weeks).toHaveLength(12);
    expect(weeks[11].start).toBe('2026-12-28');
    expect(weeks[0].start).toBe('2026-10-12');
    expect(weeks.every((w) => w.days.length === 7)).toBe(true);
  });

  it('marks done, missed, open today and future days', () => {
    const weeks = buildHeatmap({
      today,
      frequency: EVERY_DAY,
      doneDates: new Set(['2026-12-28']),
      weeks: 1,
    });
    expect(weeks[0].days.map((c) => c.status)).toEqual([
      'done',
      'missed',
      'open',
      'future',
      'future',
      'future',
      'future',
    ]);
  });

  it('shows unscheduled days as rest, even with a check-in', () => {
    const weeks = buildHeatmap({
      today,
      frequency: ['Sat', 'Mon', 'Wed'],
      doneDates: new Set(['2026-12-29']),
      weeks: 1,
    });
    expect(statusOn(weeks, '2026-12-29')).toBe('rest');
    expect(statusOn(weeks, '2026-12-28')).toBe('missed');
  });

  it('does not count days before the habit was created', () => {
    const weeks = buildHeatmap({
      today,
      frequency: EVERY_DAY,
      doneDates: new Set(['2026-12-29']),
      createdOn: '2026-12-29',
      weeks: 1,
    });
    expect(statusOn(weeks, '2026-12-28')).toBe('before');
    expect(statusOn(weeks, '2026-12-29')).toBe('done');
  });

  it('labels a week when its month starts', () => {
    const weeks = buildHeatmap({ today, frequency: EVERY_DAY, doneDates: new Set(), weeks: 6 });
    expect(weeks.map((w) => w.label)).toEqual(['Nov', null, 'Dec', null, null, null]);
  });
});

describe('completionStats', () => {
  it('counts done over scheduled days that are over', () => {
    const weeks = buildHeatmap({
      today,
      frequency: EVERY_DAY,
      doneDates: new Set(['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-28', '2026-12-30']),
      createdOn: '2026-12-21',
      weeks: 2,
    });
    // 21-29 Dec: 4 done, 5 missed. Today counts once it is done; an open today would not.
    expect(completionStats(weeks)).toEqual({ done: 5, scheduled: 10, rate: 0.5 });
  });

  it('is zero with nothing scheduled yet', () => {
    const weeks = buildHeatmap({
      today,
      frequency: ['Sun'],
      doneDates: new Set(),
      createdOn: today,
      weeks: 1,
    });
    expect(completionStats(weeks)).toEqual({ done: 0, scheduled: 0, rate: 0 });
  });
});

it('heatmapStart is the first Monday shown', () => {
  expect(heatmapStart(today)).toBe('2026-10-12');
  expect(heatmapStart(today, 1)).toBe('2026-12-28');
});
