import { type ConfigPlugin, withAppBuildGradle } from 'expo/config-plugins';

const RELEASE_SIGNING_MARKER = '// ceki-release-signing-config';
const RELEASE_TASK_GUARD_MARKER = '// ceki-release-signing-required';

const releaseSigningConfig = `
        ${RELEASE_SIGNING_MARKER}
        release {
            storeFile file(System.getenv("ANDROID_KEYSTORE_FILE") ?: "missing-release.keystore")
            storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD") ?: ""
            keyAlias System.getenv("ANDROID_KEY_ALIAS") ?: ""
            keyPassword System.getenv("ANDROID_KEY_PASSWORD") ?: ""
        }
`;

const releaseTaskGuard = `
${RELEASE_TASK_GUARD_MARKER}
def cekiReleaseSigningVariables = [
    'ANDROID_KEYSTORE_FILE',
    'ANDROID_KEYSTORE_PASSWORD',
    'ANDROID_KEY_ALIAS',
    'ANDROID_KEY_PASSWORD'
].every { variableName ->
    def value = System.getenv(variableName)
    value != null && !value.isEmpty()
}

gradle.taskGraph.whenReady { taskGraph ->
    def releaseBuildRequested = taskGraph.allTasks.any { task ->
        task.project == project && (task.name == 'assembleRelease' || task.name == 'bundleRelease')
    }
    if (releaseBuildRequested && !cekiReleaseSigningVariables) {
        throw new GradleException('Release builds require the Android signing environment variables.')
    }
}
`;

export function addAndroidReleaseSigning(contents: string): string {
  let updated = contents;

  if (!updated.includes(RELEASE_SIGNING_MARKER)) {
    const anchor = 'signingConfigs {';
    const anchorIndex = updated.indexOf(anchor);
    if (anchorIndex < 0) throw new Error('Android Gradle signingConfigs block was not found.');
    const insertionIndex = anchorIndex + anchor.length;
    updated = `${updated.slice(0, insertionIndex)}${releaseSigningConfig}${updated.slice(insertionIndex)}`;
  }

  const buildTypesIndex = updated.indexOf('buildTypes {');
  const releaseBuildTypeIndex = updated.indexOf('release {', buildTypesIndex);
  if (buildTypesIndex < 0 || releaseBuildTypeIndex < 0) {
    throw new Error('Android Gradle release build type was not found.');
  }

  const releaseDebugSigning = 'signingConfig signingConfigs.debug';
  const debugSigningIndex = updated.indexOf(releaseDebugSigning, releaseBuildTypeIndex);
  if (debugSigningIndex >= 0) {
    updated = `${updated.slice(0, debugSigningIndex)}signingConfig signingConfigs.release${updated.slice(debugSigningIndex + releaseDebugSigning.length)}`;
  } else if (!updated.slice(releaseBuildTypeIndex).includes('signingConfig signingConfigs.release')) {
    throw new Error('Android Gradle release signing line was not found.');
  }

  if (!updated.includes(RELEASE_TASK_GUARD_MARKER)) {
    const separator = updated.endsWith('\n') ? '' : '\n';
    updated = `${updated}${separator}${releaseTaskGuard}\n`;
  }

  return updated;
}

const withAndroidReleaseSigning: ConfigPlugin = (config) => withAppBuildGradle(config, (modConfig) => {
  modConfig.modResults.contents = addAndroidReleaseSigning(modConfig.modResults.contents);
  return modConfig;
});

export default withAndroidReleaseSigning;
