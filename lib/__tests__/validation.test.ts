import { emptyHabitForm } from '../habit-form';
import {
  hasErrors,
  validateEmail,
  validateFullName,
  validateHabitForm,
  validateNewPassword,
  validateSignIn,
  validateUsername,
} from '../validation';

describe('account fields', () => {
  it('checks emails', () => {
    expect(validateEmail('')).toBe('Enter your email.');
    expect(validateEmail('tanvir@')).toMatch(/email address/);
    expect(validateEmail(' demo@habits.test ')).toBeUndefined();
  });

  it('checks new passwords and the repeat', () => {
    expect(validateNewPassword('short')).toEqual({ password: 'Use at least 8 characters.' });
    expect(validateNewPassword('habitdemo123', 'habitdemo12')).toEqual({
      confirm: 'The passwords do not match.',
    });
    expect(validateNewPassword('habitdemo123', 'habitdemo123')).toEqual({});
  });

  it('needs both sign-in fields', () => {
    expect(hasErrors(validateSignIn('', ''))).toBe(true);
    expect(hasErrors(validateSignIn('demo@habits.test', 'x'))).toBe(false);
  });

  it('matches the username rule of the profiles table (lower case)', () => {
    expect(validateUsername('tanvir_92')).toBeUndefined();
    expect(validateUsername('ab')).toBeDefined();
    expect(validateUsername('Tanvir')).toBeDefined();
    expect(validateUsername('has space')).toBeDefined();
  });

  it('checks names', () => {
    expect(validateFullName('  ')).toBe('Enter your name.');
    expect(validateFullName('x'.repeat(61))).toBeDefined();
    expect(validateFullName('Nusrat Jahan')).toBeUndefined();
  });
});

describe('validateHabitForm', () => {
  const valid = { ...emptyHabitForm(), title: 'Read 10 pages' };

  it('accepts a complete habit', () => {
    expect(validateHabitForm(valid)).toEqual({});
  });

  it('needs a title of at most 100 characters', () => {
    expect(validateHabitForm({ ...valid, title: '   ' }).title).toBe('Give the habit a name.');
    expect(validateHabitForm({ ...valid, title: 'x'.repeat(101) }).title).toBeDefined();
  });

  it('limits the description to 280 characters', () => {
    expect(validateHabitForm({ ...valid, description: 'x'.repeat(281) }).description).toBeDefined();
  });

  it('needs at least one valid weekday', () => {
    expect(validateHabitForm({ ...valid, frequency: [] }).frequency).toBe('Pick at least one day.');
    expect(validateHabitForm({ ...valid, frequency: ['Funday'] }).frequency).toBeDefined();
  });

  it('checks the reminder time only when reminders are on', () => {
    expect(
      validateHabitForm({ ...valid, reminderOn: true, reminderMinutes: 1440 }).reminder
    ).toBeDefined();
    expect(validateHabitForm({ ...valid, reminderOn: false, reminderMinutes: 1440 })).toEqual({});
  });
});
