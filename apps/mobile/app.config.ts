import type { ExpoConfig } from 'expo/config';

import { googleRedirectForClient } from './plugins/google-redirect.cjs';

const androidPackage = 'com.ceki.mobile';
const googleAndroidClientId = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ?? '';
const googleRedirect = googleRedirectForClient(googleAndroidClientId);
const appVersion = process.env.CEKI_ANDROID_VERSION_NAME ?? '0.1.0';
const androidVersionCode = Number(process.env.CEKI_ANDROID_VERSION_CODE ?? '1');
const apiUrl = process.env.EXPO_PUBLIC_CEKI_API_URL ?? '';
const localApiTest = process.env.CEKI_LOCAL_API_TEST === 'true';
const localApiTestUrl = 'http://localhost:8787';

if (!Number.isSafeInteger(androidVersionCode) || androidVersionCode < 1) {
  throw new Error('CEKI_ANDROID_VERSION_CODE must be a positive integer.');
}

if (localApiTest && apiUrl !== localApiTestUrl) {
  throw new Error(`CEKI_LOCAL_API_TEST requires EXPO_PUBLIC_CEKI_API_URL=${localApiTestUrl}.`);
}

const config: ExpoConfig = {
  name: 'Ceki',
  slug: 'ceki',
  scheme: googleRedirect === null ? androidPackage : [androidPackage, googleRedirect.scheme],
  version: appVersion,
  orientation: 'portrait',
  android: {
    package: androidPackage,
    versionCode: androidVersionCode,
  },
  plugins: [
    ...(localApiTest ? ['./plugins/with-local-api-cleartext'] : []),
    './plugins/with-android-release-signing',
    'expo-router',
    'expo-secure-store',
    [
      'expo-font',
      {
        fonts: [
          './assets/fonts/LilitaOne-Regular.ttf',
          './assets/fonts/Nunito.ttf',
          './assets/fonts/JetBrainsMono-Regular.ttf',
        ],
        android: {
          fonts: [
            { fontFamily: 'LilitaOne', fontDefinitions: [{ path: './assets/fonts/LilitaOne-Regular.ttf', weight: 400 }] },
            { fontFamily: 'Nunito', fontDefinitions: [{ path: './assets/fonts/Nunito.ttf', weight: 400 }] },
            { fontFamily: 'JetBrainsMono', fontDefinitions: [{ path: './assets/fonts/JetBrainsMono-Regular.ttf', weight: 400 }] },
          ],
        },
        ios: {
          fonts: [
            './assets/fonts/LilitaOne-Regular.ttf',
            './assets/fonts/Nunito.ttf',
            './assets/fonts/JetBrainsMono-Regular.ttf',
          ],
        },
      },
    ],
  ],
  extra: {
    apiUrl,
    googleAndroidClientId,
    googleAndroidRedirectUri: googleRedirect?.uri ?? '',
  },
};

export default config;
