import { isPushSupported } from '../push-support';

describe('isPushSupported', () => {
  it('is off in the browser and on simulators', () => {
    expect(isPushSupported({ os: 'web', isDevice: true })).toBe(false);
    expect(isPushSupported({ os: 'ios', isDevice: false })).toBe(false);
  });

  it('is on for a real iPhone', () => {
    expect(isPushSupported({ os: 'ios', isDevice: true })).toBe(true);
  });

  it('needs Firebase config on Android', () => {
    expect(isPushSupported({ os: 'android', isDevice: true })).toBe(false);
    expect(
      isPushSupported({
        os: 'android',
        isDevice: true,
        googleServicesFile: './google-services.json',
      })
    ).toBe(true);
  });
});
