import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra;

function publicValue(key: string): string {
  const value: unknown = extra?.[key];
  return typeof value === 'string' ? value.trim() : '';
}

export const API_BASE_URL = publicValue('apiUrl').replace(/\/+$/, '');
export const GOOGLE_ANDROID_CLIENT_ID = publicValue('googleAndroidClientId');
export const GOOGLE_ANDROID_REDIRECT_URI = publicValue('googleAndroidRedirectUri');
