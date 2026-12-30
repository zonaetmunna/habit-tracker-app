import type { LeaderboardEntry } from './types';

export type LeaderboardFilter = 'everyone' | 'following';
export type RankedEntry = LeaderboardEntry & { rank: number; isMe: boolean; isFollowing: boolean };

/**
 * Ranks are global (by xp, then longest streak, as the view orders them) so a person keeps
 * their rank under the Following filter. The Following list always includes me for context.
 */
export function rankLeaderboard(
  rows: readonly LeaderboardEntry[],
  options: { meId?: string; following: readonly string[]; filter: LeaderboardFilter }
): RankedEntry[] {
  const following = new Set(options.following);
  const sorted = [...rows].sort((a, b) => b.xp - a.xp || b.longest_streak - a.longest_streak);
  let rank = 0;
  let previous: LeaderboardEntry | null = null;
  const ranked = sorted.map((row, index) => {
    const tied =
      previous && previous.xp === row.xp && previous.longest_streak === row.longest_streak;
    rank = tied ? rank : index + 1;
    previous = row;
    return { ...row, rank, isMe: row.id === options.meId, isFollowing: following.has(row.id) };
  });
  return options.filter === 'everyone' ? ranked : ranked.filter((r) => r.isFollowing || r.isMe);
}

export function displayName(entry: { full_name: string | null; username: string }): string {
  return entry.full_name?.trim() || entry.username;
}

export function initials(name: string): string {
  const parts = name
    .trim()
    .split(/[\s_]+/)
    .filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : name.slice(0, 2);
  return letters.toUpperCase();
}
