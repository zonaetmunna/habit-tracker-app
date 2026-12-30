import { emptyHabitForm, formToHabitInput, habitToForm, toggleDay } from '../habit-form';
import type { Habit } from '../types';

const habit: Habit = {
  id: 'h1',
  user_id: 'u1',
  title: 'Gym — push day',
  description: 'Bench, overhead press, dips.',
  icon: 'barbell',
  color: 'rose',
  frequency: ['Sat', 'Mon', 'Wed'],
  reminder_time: '19:00:00',
  is_active: true,
  created_at: '2026-10-16T08:00:00Z',
  updated_at: '2026-10-16T08:00:00Z',
};

describe('habit form mapping', () => {
  it('starts with every day and no reminder', () => {
    expect(emptyHabitForm()).toMatchObject({
      frequency: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      reminderOn: false,
    });
  });

  it('loads a habit into the form', () => {
    expect(habitToForm(habit)).toEqual({
      title: 'Gym — push day',
      description: 'Bench, overhead press, dips.',
      frequency: ['Mon', 'Wed', 'Sat'],
      reminderOn: true,
      reminderMinutes: 19 * 60,
      icon: 'barbell',
      color: 'rose',
    });
  });

  it('writes the columns the habits table expects', () => {
    const values = { ...habitToForm(habit), title: '  Gym — push day ', description: '   ' };
    expect(formToHabitInput(values)).toEqual({
      title: 'Gym — push day',
      description: null,
      frequency: ['Mon', 'Wed', 'Sat'],
      reminder_time: '19:00',
      icon: 'barbell',
      color: 'rose',
    });
  });

  it('clears the reminder when it is switched off', () => {
    expect(formToHabitInput({ ...habitToForm(habit), reminderOn: false }).reminder_time).toBeNull();
  });

  it('toggles days and keeps calendar order', () => {
    expect(toggleDay(['Wed', 'Mon'], 'Sat')).toEqual(['Mon', 'Wed', 'Sat']);
    expect(toggleDay(['Mon', 'Wed'], 'Mon')).toEqual(['Wed']);
  });
});
