import { compactNumber, levelForXp, levelProgress, xpForLevel } from '../levels';

describe('levels', () => {
  it('matches the trigger formula 1 + floor(sqrt(xp) / 10)', () => {
    expect(levelForXp(0)).toBe(1);
    expect(levelForXp(99)).toBe(1);
    expect(levelForXp(100)).toBe(2);
    expect(levelForXp(230)).toBe(2); // the pgTAP streaks test ends on 230 xp, level 2
    expect(levelForXp(2460)).toBe(5);
    expect(levelForXp(-50)).toBe(1);
  });

  it('knows where each level starts', () => {
    expect([1, 2, 3, 4, 5].map(xpForLevel)).toEqual([0, 100, 400, 900, 1600]);
  });

  it('reports progress inside a level', () => {
    expect(levelProgress(2340)).toEqual({
      level: 5,
      into: 740,
      span: 900,
      toNext: 160,
      ratio: 740 / 900,
      checkInsToNext: 16,
    });
  });

  it('starts at level 1 with 10 check-ins to go', () => {
    expect(levelProgress(0)).toMatchObject({ level: 1, into: 0, span: 100, checkInsToNext: 10 });
  });
});

it('compacts large numbers', () => {
  expect(compactNumber(980)).toBe('980');
  expect(compactNumber(1000)).toBe('1k');
  expect(compactNumber(2460)).toBe('2.5k');
  expect(compactNumber(12_400)).toBe('12k');
});
