import { displayName, initials, rankLeaderboard } from '../leaderboard';
import type { LeaderboardEntry } from '../types';

const row = (
  id: string,
  xp: number,
  longest = 0,
  full_name: string | null = null
): LeaderboardEntry => ({
  id,
  username: `user_${id}`,
  full_name,
  avatar_url: null,
  xp,
  level: 1,
  current_streak: 0,
  longest_streak: longest,
});

const rows = [
  row('c', 1660, 34),
  row('a', 2460, 50),
  row('b', 2340, 24),
  row('d', 1660, 34),
  row('e', 460, 4),
];

describe('rankLeaderboard', () => {
  it('ranks by xp then longest streak, sharing ranks on ties', () => {
    const ranked = rankLeaderboard(rows, { meId: 'b', following: [], filter: 'everyone' });
    expect(ranked.map((r) => [r.id, r.rank])).toEqual([
      ['a', 1],
      ['b', 2],
      ['c', 3],
      ['d', 3],
      ['e', 5],
    ]);
    expect(ranked.find((r) => r.isMe)?.id).toBe('b');
  });

  it('keeps global ranks under the Following filter and includes me', () => {
    const ranked = rankLeaderboard(rows, { meId: 'b', following: ['e', 'a'], filter: 'following' });
    expect(ranked.map((r) => [r.id, r.rank, r.isFollowing])).toEqual([
      ['a', 1, true],
      ['b', 2, false],
      ['e', 5, true],
    ]);
  });
});

describe('names', () => {
  it('prefers the full name', () => {
    expect(displayName({ full_name: 'Nusrat Jahan', username: 'nusrat' })).toBe('Nusrat Jahan');
    expect(displayName({ full_name: '  ', username: 'nusrat' })).toBe('nusrat');
  });

  it('makes initials', () => {
    expect(initials('Tanvir Ahmed')).toBe('TA');
    expect(initials('Tasnim Chowdhury Rafa')).toBe('TR');
    expect(initials('mehedi_dev')).toBe('MD');
    expect(initials('arif')).toBe('AR');
  });
});
