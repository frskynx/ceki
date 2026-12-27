import { describe, expect, it } from '@jest/globals';

import { addAndroidReleaseSigning } from './with-android-release-signing';

const generatedGradle = `android {
    signingConfigs {
        debug {
            storeFile file('debug.keystore')
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
        }
    }
    buildTypes {
        debug {
            signingConfig signingConfigs.debug
        }
        release {
            signingConfig signingConfigs.debug
        }
    }
}
`;

describe('Android release signing config plugin', () => {
  it('uses CI signing variables for release without changing debug signing', () => {
    const result = addAndroidReleaseSigning(generatedGradle);

    expect(result).toContain('storeFile file(System.getenv("ANDROID_KEYSTORE_FILE") ?: "missing-release.keystore")');
    expect(result).toContain('signingConfig signingConfigs.release');
    expect(result).toContain('debug {\n            signingConfig signingConfigs.debug');
    expect(result).toContain("task.name == 'assembleRelease'");
  });

  it('is idempotent when Expo prebuild applies the plugin again', () => {
    const once = addAndroidReleaseSigning(generatedGradle);

    expect(addAndroidReleaseSigning(once)).toBe(once);
  });

  it('fails rather than silently keeping debug signing when the Gradle template changes', () => {
    expect(() => addAndroidReleaseSigning('android {}')).toThrow('signingConfigs block was not found');
  });
});
