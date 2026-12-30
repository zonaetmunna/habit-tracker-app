import { chain, called } from '../../test/supabase-chain';
import { supabase } from '../../lib/supabase';
import { useLeaderboardStore } from '../leaderboardStore';

jest.mock('../../lib/supabase', () => ({ supabase: { from: jest.fn() } }));
const from = supabase.from as unknown as jest.Mock;
const state = () => useLeaderboardStore.getState();

beforeEach(() => {
  jest.clearAllMocks();
  state().reset();
});

it('loads the board and who I follow', async () => {
  const board = chain({ data: [{ id: 'a', xp: 10 }] });
  const follows = chain({ data: [{ following_id: 'a' }] });
  from.mockImplementation((table: string) => (table === 'leaderboard' ? board : follows));

  await state().fetch('me');

  expect(called(follows, 'eq')).toEqual([['follower_id', 'me']]);
  expect(state()).toMatchObject({ status: 'ready', following: ['a'], rows: [{ id: 'a', xp: 10 }] });
});

it('follows and unfollows through the followers table', async () => {
  const insert = chain();
  from.mockReturnValueOnce(insert);
  await state().toggleFollow('me', 'a');
  expect(called(insert, 'insert')).toEqual([[{ follower_id: 'me', following_id: 'a' }]]);
  expect(state().following).toEqual(['a']);

  const remove = chain();
  from.mockReturnValueOnce(remove);
  await state().toggleFollow('me', 'a');
  expect(called(remove, 'eq')).toEqual([
    ['follower_id', 'me'],
    ['following_id', 'a'],
  ]);
  expect(state().following).toEqual([]);
});

it('rolls a follow back when RLS refuses it', async () => {
  from.mockReturnValue(chain({ error: { message: 'new row violates row-level security policy' } }));
  await expect(state().toggleFollow('me', 'a')).rejects.toBeTruthy();
  expect(state().following).toEqual([]);
  expect(state().error).toMatch(/row-level security/);
});
