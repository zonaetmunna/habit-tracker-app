import {
  addDays,
  daysBetween,
  describeFrequency,
  formatDate,
  formatDayLong,
  formatTime,
  isScheduledOn,
  parseTime,
  startOfWeek,
  todayInZone,
  toTimeValue,
  weekdayOf,
} from '../date-utils';

describe('todayInZone', () => {
  // 30 Dec 2026, 20:30 UTC: already 31 Dec in Dhaka (UTC+6), still 30 Dec in Toronto.
  const now = new Date('2026-12-30T20:30:00Z');

  it('uses the profile time zone, like the habit_streaks view', () => {
    expect(todayInZone('Asia/Dhaka', now)).toBe('2026-12-31');
    expect(todayInZone('America/Toronto', now)).toBe('2026-12-30');
    expect(todayInZone('Europe/London', now)).toBe('2026-12-30');
  });

  it('falls back to the device day for a missing or unknown zone', () => {
    expect(todayInZone(null, now)).toBe(formatDate(now));
    expect(todayInZone('Mars/Olympus_Mons', now)).toBe(formatDate(now));
  });
});

describe('day math', () => {
  it('adds days across months, years and leap days', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2024-03-01', -1)).toBe('2024-02-29');
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30');
  });

  it('counts days between dates', () => {
    expect(daysBetween('2026-01-01', '2026-03-01')).toBe(59);
    expect(daysBetween('2026-03-01', '2026-01-01')).toBe(-59);
  });

  it('names weekdays with the frequency column values', () => {
    expect(weekdayOf('2026-12-30')).toBe('Wed');
    expect(weekdayOf('2027-01-03')).toBe('Sun');
  });

  it('finds the Monday of a week', () => {
    expect(startOfWeek('2026-12-30')).toBe('2026-12-28');
    expect(startOfWeek('2027-01-03')).toBe('2026-12-28');
    expect(startOfWeek('2026-12-28')).toBe('2026-12-28');
  });

  it('checks a schedule', () => {
    expect(isScheduledOn(['Sat', 'Mon', 'Wed'], '2026-12-30')).toBe(true);
    expect(isScheduledOn(['Sat', 'Mon', 'Wed'], '2026-12-31')).toBe(false);
  });

  it('formats a long day label', () => {
    expect(formatDayLong('2026-12-30')).toBe('Wed, 30 Dec');
  });
});

describe('describeFrequency', () => {
  it('names common schedules', () => {
    expect(describeFrequency(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])).toBe('Every day');
    expect(describeFrequency(['Fri', 'Mon', 'Tue', 'Wed', 'Thu'])).toBe('Weekdays');
    expect(describeFrequency(['Sun', 'Mon', 'Tue', 'Wed', 'Thu'])).toBe('Sun–Thu');
    expect(describeFrequency(['Sun', 'Sat'])).toBe('Weekends');
  });

  it('lists other days in calendar order', () => {
    expect(describeFrequency(['Wed', 'Sat', 'Mon'])).toBe('Mon, Wed, Sat');
  });
});

describe('times', () => {
  it('parses database times', () => {
    expect(parseTime('05:40:00')).toBe(340);
    expect(parseTime('22:15')).toBe(1335);
    expect(parseTime('24:00')).toBeNull();
    expect(parseTime('7pm')).toBeNull();
    expect(parseTime(null)).toBeNull();
  });

  it('writes HH:MM and wraps around midnight', () => {
    expect(toTimeValue(340)).toBe('05:40');
    expect(toTimeValue(-15)).toBe('23:45');
    expect(toTimeValue(1440)).toBe('00:00');
  });

  it('shows 12-hour times', () => {
    expect(formatTime('05:40:00')).toBe('5:40 AM');
    expect(formatTime('12:05')).toBe('12:05 PM');
    expect(formatTime('00:30')).toBe('12:30 AM');
    expect(formatTime('22:15:00')).toBe('10:15 PM');
    expect(formatTime(null)).toBe('');
  });
});
