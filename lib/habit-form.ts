import { parseTime, toTimeValue, WEEKDAYS } from './date-utils';
import type { Habit, HabitInput } from './types';
import type { HabitFormValues } from './validation';

const DEFAULT_REMINDER = 20 * 60; // 8:00 PM

export const emptyHabitForm = (): HabitFormValues => ({
  title: '',
  description: '',
  frequency: [...WEEKDAYS],
  reminderOn: false,
  reminderMinutes: DEFAULT_REMINDER,
  icon: 'leaf',
  color: 'green',
});

export function habitToForm(habit: Habit): HabitFormValues {
  const reminder = parseTime(habit.reminder_time);
  return {
    title: habit.title,
    description: habit.description ?? '',
    frequency: WEEKDAYS.filter((day) => habit.frequency.includes(day)),
    reminderOn: reminder !== null,
    reminderMinutes: reminder ?? DEFAULT_REMINDER,
    icon: habit.icon ?? 'leaf',
    color: habit.color ?? 'green',
  };
}

export function formToHabitInput(values: HabitFormValues): HabitInput {
  return {
    title: values.title.trim(),
    description: values.description.trim() || null,
    // Calendar order, no duplicates: the column check only allows these seven values.
    frequency: WEEKDAYS.filter((day) => values.frequency.includes(day)),
    reminder_time: values.reminderOn ? toTimeValue(values.reminderMinutes) : null,
    icon: values.icon,
    color: values.color,
  };
}

export function toggleDay(frequency: readonly string[], day: string): string[] {
  const next = frequency.includes(day) ? frequency.filter((d) => d !== day) : [...frequency, day];
  return WEEKDAYS.filter((d) => next.includes(d));
}
