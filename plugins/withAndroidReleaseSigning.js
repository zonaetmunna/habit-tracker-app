// Expo config plugin: sign Android release builds with the upload key from the environment.
//
// `expo prebuild` generates android/app/build.gradle with release builds signed by the debug
// key. This plugin adds a `release` signing config that reads four environment variables and
// uses it when they are set (CI sets them from GitHub secrets). Without them, release builds
// keep the debug key, so a local `./gradlew assembleRelease` still works for testing.
//
//   ANDROID_KEYSTORE_FILE      absolute path to the .jks file
//   ANDROID_KEYSTORE_PASSWORD  keystore password
//   ANDROID_KEY_ALIAS          key alias
//   ANDROID_KEY_PASSWORD       key password
const { withAppBuildGradle } = require('expo/config-plugins');

const MARKER = '// withAndroidReleaseSigning';

const RELEASE_CONFIG = `
        release { ${MARKER}
            if (System.getenv('ANDROID_KEYSTORE_FILE')) {
                storeFile file(System.getenv('ANDROID_KEYSTORE_FILE'))
                storePassword System.getenv('ANDROID_KEYSTORE_PASSWORD')
                keyAlias System.getenv('ANDROID_KEY_ALIAS')
                keyPassword System.getenv('ANDROID_KEY_PASSWORD')
            }
        }`;

function addReleaseSigning(gradle) {
  if (gradle.includes(MARKER)) return gradle;

  const signingConfigs = gradle.indexOf('signingConfigs {');
  if (signingConfigs === -1)
    throw new Error('withAndroidReleaseSigning: signingConfigs block not found');
  const insertAt = signingConfigs + 'signingConfigs {'.length;
  let result = gradle.slice(0, insertAt) + RELEASE_CONFIG + gradle.slice(insertAt);

  // In buildTypes.release, swap the debug signing config for the release one when it is set up.
  const buildTypes = result.indexOf('buildTypes {');
  const releaseType = result.indexOf('release {', buildTypes);
  const debugSigning = result.indexOf('signingConfig signingConfigs.debug', releaseType);
  if (buildTypes === -1 || releaseType === -1 || debugSigning === -1) {
    throw new Error('withAndroidReleaseSigning: release build type not found');
  }
  result =
    result.slice(0, debugSigning) +
    "signingConfig System.getenv('ANDROID_KEYSTORE_FILE') ? signingConfigs.release : signingConfigs.debug" +
    result.slice(debugSigning + 'signingConfig signingConfigs.debug'.length);
  return result;
}

module.exports = function withAndroidReleaseSigning(config) {
  return withAppBuildGradle(config, (modConfig) => {
    modConfig.modResults.contents = addReleaseSigning(modConfig.modResults.contents);
    return modConfig;
  });
};

module.exports.addReleaseSigning = addReleaseSigning;
