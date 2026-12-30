// Calendar-day helpers. Dates are 'YYYY-MM-DD' strings and all math runs in UTC, so a
// daylight-saving change or the device time zone can never shift a day.

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
export type Weekday = (typeof WEEKDAYS)[number];

const BY_UTC_DAY: Weekday[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const toUtc = (date: string) => new Date(`${date}T00:00:00Z`);

/** Local calendar day of a Date, as YYYY-MM-DD. */
export function formatDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone });
    return true;
  } catch {
    return false;
  }
}

/** "Today" in the profile's time zone, which is also what the habit_streaks view uses. */
export function todayInZone(timeZone: string | null | undefined, now: Date = new Date()): string {
  if (!timeZone || !isValidTimeZone(timeZone)) return formatDate(now);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function addDays(date: string, days: number): string {
  const d = toUtc(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((toUtc(to).getTime() - toUtc(from).getTime()) / 86_400_000);
}

export function weekdayOf(date: string): Weekday {
  return BY_UTC_DAY[toUtc(date).getUTCDay()];
}

export function isScheduledOn(frequency: readonly string[], date: string): boolean {
  return frequency.includes(weekdayOf(date));
}

/** Monday of the week that contains `date`. */
export function startOfWeek(date: string): string {
  return addDays(date, -WEEKDAYS.indexOf(weekdayOf(date)));
}

export function monthLabel(date: string): string {
  return MONTHS[toUtc(date).getUTCMonth()];
}

/** "Tue, 30 Dec" */
export function formatDayLong(date: string): string {
  const d = toUtc(date);
  return `${weekdayOf(date)}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

/** Puts the days in calendar order and names common sets: "Every day", "Weekdays", "Sun–Thu". */
export function describeFrequency(frequency: readonly string[]): string {
  const days = WEEKDAYS.filter((day) => frequency.includes(day));
  const set = days.join(',');
  if (days.length === 7) return 'Every day';
  if (set === 'Mon,Tue,Wed,Thu,Fri') return 'Weekdays';
  if (set === 'Mon,Tue,Wed,Thu,Sun') return 'Sun–Thu';
  if (set === 'Sat,Sun') return 'Weekends';
  return days.join(', ');
}

/** 'HH:MM[:SS]' to minutes after midnight, or null when it is not a valid time. */
export function parseTime(value: string | null | undefined): number | null {
  const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(value ?? '');
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

/** Minutes after midnight to the 'HH:MM' the reminder_time column takes. */
export function toTimeValue(minutes: number): string {
  const wrapped = ((minutes % 1440) + 1440) % 1440;
  const h = String(Math.floor(wrapped / 60)).padStart(2, '0');
  const m = String(wrapped % 60).padStart(2, '0');
  return `${h}:${m}`;
}

/** '05:40:00' to '5:40 AM'. */
export function formatTime(value: string | null | undefined): string {
  const minutes = parseTime(value);
  if (minutes === null) return '';
  const h = Math.floor(minutes / 60);
  const m = String(minutes % 60).padStart(2, '0');
  return `${h % 12 === 0 ? 12 : h % 12}:${m} ${h < 12 ? 'AM' : 'PM'}`;
}
