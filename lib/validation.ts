import { WEEKDAYS } from './date-utils';

export const MIN_PASSWORD_LENGTH = 8;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME = /^[a-z0-9_]{3,25}$/;

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

export const hasErrors = (errors: Record<string, string | undefined>) =>
  Object.values(errors).some(Boolean);

export function validateEmail(email: string): string | undefined {
  if (!email.trim()) return 'Enter your email.';
  if (!EMAIL.test(email.trim())) return 'That does not look like an email address.';
}

export function validateNewPassword(
  password: string,
  confirm?: string
): FieldErrors<'password' | 'confirm'> {
  const errors: FieldErrors<'password' | 'confirm'> = {};
  if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  if (confirm !== undefined && confirm !== password) errors.confirm = 'The passwords do not match.';
  return errors;
}

export function validateSignIn(email: string, password: string): FieldErrors<'email' | 'password'> {
  return { email: validateEmail(email), password: password ? undefined : 'Enter your password.' };
}

export function validateUsername(username: string): string | undefined {
  if (!USERNAME.test(username)) return '3–25 lowercase letters, numbers or _.';
}

export function validateFullName(name: string): string | undefined {
  if (!name.trim()) return 'Enter your name.';
  if (name.trim().length > 60) return 'Keep it under 60 characters.';
}

export type HabitFormValues = {
  title: string;
  description: string;
  frequency: string[];
  reminderOn: boolean;
  /** Minutes after midnight. */
  reminderMinutes: number;
  icon: string;
  color: string;
};

export function validateHabitForm(
  values: HabitFormValues
): FieldErrors<'title' | 'description' | 'frequency' | 'reminder'> {
  const errors: FieldErrors<'title' | 'description' | 'frequency' | 'reminder'> = {};
  const title = values.title.trim();
  if (!title) errors.title = 'Give the habit a name.';
  else if (title.length > 100) errors.title = 'Keep the name under 100 characters.';
  if (values.description.trim().length > 280) errors.description = 'Keep it under 280 characters.';
  if (!values.frequency.some((day) => (WEEKDAYS as readonly string[]).includes(day))) {
    errors.frequency = 'Pick at least one day.';
  }
  const m = values.reminderMinutes;
  if (values.reminderOn && !(Number.isInteger(m) && m >= 0 && m < 1440)) {
    errors.reminder = 'Pick a reminder time.';
  }
  return errors;
}
