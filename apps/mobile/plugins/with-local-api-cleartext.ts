import { type ConfigPlugin, withAndroidManifest } from 'expo/config-plugins';

type AndroidApplication = {
  $: Record<string, string | undefined>;
};

export function enableLocalApiCleartext(application: AndroidApplication): void {
  application.$['android:usesCleartextTraffic'] = 'true';
}

const withLocalApiCleartext: ConfigPlugin = (config) => withAndroidManifest(config, (modConfig) => {
  const application = modConfig.modResults.manifest.application?.[0];
  if (!application) throw new Error('Android application manifest was not found.');

  enableLocalApiCleartext(application);
  return modConfig;
});

export default withLocalApiCleartext;
