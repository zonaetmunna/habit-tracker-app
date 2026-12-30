// eslint-disable-next-line @typescript-eslint/no-require-imports
const { addReleaseSigning } = require('../withAndroidReleaseSigning');

const GENERATED = `android {
    signingConfigs {
        debug {
            storeFile file('debug.keystore')
        }
    }
    buildTypes {
        debug {
            signingConfig signingConfigs.debug
        }
        release {
            signingConfig signingConfigs.debug
            minifyEnabled false
        }
    }
}`;

describe('withAndroidReleaseSigning', () => {
  it('adds a release signing config read from the environment', () => {
    const result: string = addReleaseSigning(GENERATED);
    expect(result).toContain("storeFile file(System.getenv('ANDROID_KEYSTORE_FILE'))");
    expect(result).toContain("keyAlias System.getenv('ANDROID_KEY_ALIAS')");
  });

  it('signs release builds with it only when the keystore is configured', () => {
    const result: string = addReleaseSigning(GENERATED);
    const release = result.slice(result.indexOf('buildTypes {'));
    expect(release).toContain(
      "signingConfig System.getenv('ANDROID_KEYSTORE_FILE') ? signingConfigs.release : signingConfigs.debug"
    );
    // Debug builds keep the debug key.
    expect(release.indexOf('signingConfig signingConfigs.debug')).toBeLessThan(
      release.indexOf('release {')
    );
  });

  it('is idempotent', () => {
    const once: string = addReleaseSigning(GENERATED);
    expect(addReleaseSigning(once)).toBe(once);
  });

  it('fails loudly when the template changes', () => {
    expect(() => addReleaseSigning('android {}')).toThrow(/signingConfigs block not found/);
  });
});
