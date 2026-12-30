// Mirrors apply_habit_log_change(): level = 1 + floor(sqrt(xp) / 10), 10 xp per check-in.

export const XP_PER_CHECK_IN = 10;

export function levelForXp(xp: number): number {
  return 1 + Math.floor(Math.sqrt(Math.max(0, xp)) / 10);
}

/** XP at which `level` starts: level 2 at 100, level 3 at 400, level 4 at 900. */
export function xpForLevel(level: number): number {
  return 100 * (Math.max(1, level) - 1) ** 2;
}

export type LevelProgress = {
  level: number;
  /** XP earned inside the current level. */
  into: number;
  /** XP the current level spans. */
  span: number;
  toNext: number;
  ratio: number;
  checkInsToNext: number;
};

export function levelProgress(xp: number): LevelProgress {
  const level = levelForXp(xp);
  const start = xpForLevel(level);
  const next = xpForLevel(level + 1);
  const into = Math.max(0, xp) - start;
  const span = next - start;
  const toNext = next - Math.max(0, xp);
  return {
    level,
    into,
    span,
    toNext,
    ratio: span === 0 ? 0 : into / span,
    checkInsToNext: Math.ceil(toNext / XP_PER_CHECK_IN),
  };
}

/** 1.4k, 12k, 980 */
export function compactNumber(value: number): string {
  if (value < 1000) return String(value);
  const k = value / 1000;
  return `${k < 10 ? k.toFixed(1).replace(/\.0$/, '') : Math.round(k)}k`;
}
