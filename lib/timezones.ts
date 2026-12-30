import { isValidTimeZone } from './date-utils';

// Short list for the profile picker: where most users are, plus common places abroad.
const COMMON = [
  'Asia/Dhaka',
  'Asia/Kolkata',
  'Asia/Dubai',
  'Asia/Riyadh',
  'Asia/Kuala_Lumpur',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Australia/Sydney',
  'Europe/London',
  'Europe/Berlin',
  'America/Toronto',
  'America/New_York',
  'America/Los_Angeles',
  'UTC',
];

export function deviceTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

/** The common zones plus the device zone and the saved one, so the current value is always listed. */
export function timeZoneOptions(current: string, device: string = deviceTimeZone()): string[] {
  const extra = [current, device].filter((zone) => zone && isValidTimeZone(zone));
  return [...new Set([...extra, ...COMMON])];
}

export function timeZoneLabel(zone: string): string {
  return zone === 'UTC' ? 'UTC' : zone.split('/').pop()!.replace(/_/g, ' ');
}
