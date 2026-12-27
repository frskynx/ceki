export interface DevicePreferences {
  haptics: boolean;
}

export interface PreferenceValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

const PREFERENCES_KEY = 'ceki.preferences.v1';
const DEFAULT_PREFERENCES: DevicePreferences = { haptics: true };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parsePreferences(raw: string | null): DevicePreferences {
  if (raw === null) return DEFAULT_PREFERENCES;
  try {
    const value: unknown = JSON.parse(raw);
    if (isRecord(value) && typeof value.haptics === 'boolean') {
      return { haptics: value.haptics };
    }
  } catch {
    return DEFAULT_PREFERENCES;
  }
  return DEFAULT_PREFERENCES;
}

export function createPreferencesStore(storage: PreferenceValueStore) {
  return {
    async read(): Promise<DevicePreferences> {
      return parsePreferences(await storage.getItem(PREFERENCES_KEY));
    },
    async write(preferences: DevicePreferences): Promise<void> {
      await storage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
    },
  };
}
