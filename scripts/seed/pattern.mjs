// Turns the habit rules in data.mjs into check-in dates. supabase/seed.sql runs the same rule in
// SQL (md5 of "<habit key>:<days ago>"), so local and hosted seeds produce the same history.
import { createHash } from 'node:crypto';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// YYYY-MM-DD of "now" in an IANA time zone.
export function todayIn(timeZone, now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function addDays(date, days) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function weekdayOf(date) {
  return WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()];
}

// A stable number in [0, 1) per habit and day.
export function chance(key, daysAgo) {
  const hex = createHash('md5').update(`${key}:${daysAgo}`).digest('hex').slice(0, 8);
  return parseInt(hex, 16) / 2 ** 32;
}

const within = (ranges, daysAgo) => ranges.some(([from, to]) => daysAgo >= from && daysAgo <= to);

export function isDone(habit, daysAgo) {
  if (within(habit.gaps, daysAgo)) return false;
  if (within(habit.runs, daysAgo)) return true;
  return chance(habit.key, daysAgo) < habit.rate;
}

// Completed check-in dates, oldest first, for a habit whose owner's local day is `today`.
export function checkInDates(habit, today) {
  const dates = [];
  for (let daysAgo = habit.start; daysAgo >= 0; daysAgo--) {
    const date = addDays(today, -daysAgo);
    if (habit.frequency.includes(weekdayOf(date)) && isDone(habit, daysAgo)) dates.push(date);
  }
  return dates;
}
