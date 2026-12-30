import { chain, called } from '../../test/supabase-chain';
import { supabase } from '../../lib/supabase';
import type { Habit } from '../../lib/types';
import { useHabitStore } from '../habitStore';

jest.mock('../../lib/supabase', () => ({ supabase: { from: jest.fn() } }));
const from = supabase.from as unknown as jest.Mock;

const habit = (id: string, extra: Partial<Habit> = {}): Habit => ({
  id,
  user_id: 'u1',
  title: `Habit ${id}`,
  description: null,
  icon: 'book',
  color: 'blue',
  frequency: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  reminder_time: null,
  is_active: true,
  created_at: '2026-10-16T08:00:00Z',
  updated_at: '2026-10-16T08:00:00Z',
  ...extra,
});

const state = () => useHabitStore.getState();

beforeEach(() => {
  jest.clearAllMocks();
  state().reset();
});

it('loads active habits', async () => {
  const query = chain({ data: [habit('a'), habit('b')] });
  from.mockReturnValue(query);
  await state().fetchHabits();
  expect(from).toHaveBeenCalledWith('habits');
  expect(called(query, 'eq')).toEqual([['is_active', true]]);
  expect(state()).toMatchObject({ status: 'ready', habits: [habit('a'), habit('b')] });
});

it('keeps an error state when loading fails', async () => {
  from.mockReturnValue(chain({ error: { message: 'JWT expired' } }));
  await state().fetchHabits();
  expect(state()).toMatchObject({ status: 'error', error: 'JWT expired' });
});

it('maps one day of check-ins by habit', async () => {
  from.mockReturnValue(
    chain({
      data: [
        { habit_id: 'a', completed: true },
        { habit_id: 'b', completed: false },
      ],
    })
  );
  await state().fetchLogsForDate('2026-12-30');
  expect(state()).toMatchObject({ logsDate: '2026-12-30', doneOnDate: { a: true, b: false } });
});

describe('toggleCheckIn', () => {
  beforeEach(() =>
    useHabitStore.setState({
      logsDate: '2026-12-30',
      doneOnDate: { a: false },
      history: { a: ['2026-12-29'] },
    })
  );

  it('upserts one row per habit and day and updates history', async () => {
    const upsert = chain();
    from.mockReturnValue(upsert);
    await state().toggleCheckIn('a', '2026-12-30', true);
    expect(called(upsert, 'upsert')).toEqual([
      [{ habit_id: 'a', date: '2026-12-30', completed: true }, { onConflict: 'habit_id,date' }],
    ]);
    expect(state().doneOnDate.a).toBe(true);
    expect(state().history.a).toEqual(['2026-12-29', '2026-12-30']);
  });

  it('rolls back when the write fails', async () => {
    from.mockReturnValue(chain({ error: { message: 'offline' } }));
    await expect(state().toggleCheckIn('a', '2026-12-30', true)).rejects.toBeTruthy();
    expect(state().doneOnDate.a).toBe(false);
    expect(state().error).toMatch(/Could not save the check-in/);
  });

  it('removes a date from history when unticked', async () => {
    from.mockReturnValue(chain());
    await state().toggleCheckIn('a', '2026-12-29', false);
    expect(state().history.a).toEqual([]);
  });
});

it('creates, updates and archives habits', async () => {
  const input = {
    title: 'Read 10 pages',
    description: null,
    icon: 'book',
    color: 'blue',
    frequency: ['Mon'],
    reminder_time: '22:15',
  };
  from.mockReturnValueOnce(chain({ data: habit('n', input) }));
  await state().createHabit(input);
  expect(state().habits.map((h) => h.id)).toEqual(['n']);

  const update = chain({ data: habit('n', { ...input, title: 'Read 20 pages' }) });
  from.mockReturnValueOnce(update);
  await state().updateHabit('n', { ...input, title: 'Read 20 pages' });
  expect(state().habits[0].title).toBe('Read 20 pages');

  const archive = chain();
  from.mockReturnValueOnce(archive);
  await state().archiveHabit('n');
  expect(called(archive, 'update')).toEqual([[{ is_active: false }]]);
  expect(state().habits).toEqual([]);
});

it('fetches completed dates for the heatmap', async () => {
  const query = chain({ data: [{ date: '2026-12-28' }, { date: '2026-12-30' }] });
  from.mockReturnValue(query);
  await state().fetchHistory('a', '2026-10-12');
  expect(called(query, 'gte')).toEqual([['date', '2026-10-12']]);
  expect(state().history.a).toEqual(['2026-12-28', '2026-12-30']);
});
