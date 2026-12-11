import { formatDate, getStreakCount, isHabitScheduledForDate, parseDate } from '../date-utils';

const done = (date: string) => ({ date, completed: true });
const missed = (date: string) => ({ date, completed: false });

describe('getStreakCount', () => {
  it('returns 0 for no logs', () => {
    expect(getStreakCount([])).toBe(0);
  });

  it('returns 0 when nothing was completed', () => {
    expect(getStreakCount([missed('2026-05-01'), missed('2026-05-02')])).toBe(0);
  });

  it('counts consecutive completed days', () => {
    const logs = [done('2026-05-01'), done('2026-05-02'), done('2026-05-03')];
    expect(getStreakCount(logs)).toBe(3);
  });

  it('does not depend on the order of the logs', () => {
    const logs = [done('2026-05-02'), done('2026-05-03'), done('2026-05-01')];
    expect(getStreakCount(logs)).toBe(3);
  });

  it('breaks the streak on a missed day', () => {
    const logs = [done('2026-05-01'), missed('2026-05-02'), done('2026-05-03')];
    expect(getStreakCount(logs)).toBe(1);
  });

  it('breaks the streak on a day with no log', () => {
    const logs = [done('2026-05-01'), done('2026-05-03'), done('2026-05-04')];
    expect(getStreakCount(logs)).toBe(2);
  });

  it('counts back from the last completed day when the newest log is a miss', () => {
    const logs = [done('2026-05-01'), done('2026-05-02'), missed('2026-05-03')];
    expect(getStreakCount(logs)).toBe(2);
  });

  it('ignores duplicate logs for the same day', () => {
    const logs = [done('2026-05-01'), done('2026-05-02'), done('2026-05-02')];
    expect(getStreakCount(logs)).toBe(2);
  });

  it('crosses month and year boundaries', () => {
    expect(getStreakCount([done('2025-12-31'), done('2026-01-01')])).toBe(2);
    expect(getStreakCount([done('2024-02-28'), done('2024-02-29'), done('2024-03-01')])).toBe(3);
  });

  it('counts across a daylight saving change', () => {
    const logs = [done('2026-03-28'), done('2026-03-29'), done('2026-03-30')];
    expect(getStreakCount(logs)).toBe(3);
  });
});

describe('formatDate and parseDate', () => {
  it('use the local calendar day', () => {
    expect(formatDate(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
    expect(formatDate(new Date(2026, 0, 5, 0, 15))).toBe('2026-01-05');
  });

  it('round trip a date string', () => {
    expect(formatDate(parseDate('2026-11-30'))).toBe('2026-11-30');
  });
});

describe('isHabitScheduledForDate', () => {
  it('matches the weekday of the date', () => {
    // 2026-05-04 is a Monday
    expect(isHabitScheduledForDate(['Mon', 'Wed'], parseDate('2026-05-04'))).toBe(true);
    expect(isHabitScheduledForDate(['Tue'], parseDate('2026-05-04'))).toBe(false);
  });
});
