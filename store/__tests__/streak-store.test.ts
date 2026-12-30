import { chain } from '../../test/supabase-chain';
import { supabase } from '../../lib/supabase';
import { useStreakStore } from '../streakStore';

const channel = { on: jest.fn(), subscribe: jest.fn() };
jest.mock('../../lib/supabase', () => ({
  supabase: { from: jest.fn(), channel: jest.fn(), removeChannel: jest.fn() },
}));
const mock = supabase as unknown as Record<string, jest.Mock>;

beforeEach(() => {
  jest.clearAllMocks();
  channel.on.mockReturnValue(channel);
  channel.subscribe.mockReturnValue(channel);
  mock.channel.mockReturnValue(channel);
  mock.from.mockReturnValue(
    chain({ data: [{ habit_id: 'a', user_id: 'u1', current_streak: 19, longest_streak: 24 }] })
  );
  useStreakStore.getState().reset();
});

it('indexes streaks by habit', async () => {
  await useStreakStore.getState().fetchStreaks();
  expect(useStreakStore.getState().streaksByHabit.a.current_streak).toBe(19);
});

it('listens to my check-ins and removes the channel on cleanup', async () => {
  const onChange = jest.fn();
  const stop = useStreakStore.getState().subscribe('u1', onChange);

  expect(mock.channel).toHaveBeenCalledWith('habit-logs:u1');
  const [, filter, handler] = channel.on.mock.calls[0];
  expect(filter).toMatchObject({ table: 'habit_logs', filter: 'user_id=eq.u1' });

  handler();
  expect(onChange).toHaveBeenCalled();

  stop();
  expect(mock.removeChannel).toHaveBeenCalledWith(channel);
});
