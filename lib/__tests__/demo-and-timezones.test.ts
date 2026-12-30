import { DEMO_ACCOUNT, isDemoLoginEnabled, isDemoUser } from '../demo';
import { timeZoneLabel, timeZoneOptions } from '../timezones';

describe('demo login', () => {
  it('is on only for EXPO_PUBLIC_DEMO_LOGIN=true', () => {
    expect(isDemoLoginEnabled('true')).toBe(true);
    expect(isDemoLoginEnabled('1')).toBe(false);
    expect(isDemoLoginEnabled(undefined)).toBe(false);
  });

  it('uses the seeded demo account', () => {
    expect(DEMO_ACCOUNT).toEqual({ email: 'demo@habits.test', password: 'habitdemo123' });
    expect(isDemoUser('demo@habits.test')).toBe(true);
    expect(isDemoUser('nusrat@habits.test')).toBe(false);
  });
});

describe('time zone options', () => {
  it('lists the saved and device zones first, without duplicates', () => {
    const options = timeZoneOptions('Pacific/Auckland', 'Asia/Dhaka');
    expect(options.slice(0, 2)).toEqual(['Pacific/Auckland', 'Asia/Dhaka']);
    expect(options.filter((z) => z === 'Asia/Dhaka')).toHaveLength(1);
    expect(options).toContain('America/Toronto');
  });

  it('drops invalid zones', () => {
    expect(timeZoneOptions('Not/AZone', 'UTC')[0]).toBe('UTC');
  });

  it('labels zones by city', () => {
    expect(timeZoneLabel('America/Los_Angeles')).toBe('Los Angeles');
    expect(timeZoneLabel('UTC')).toBe('UTC');
  });
});
