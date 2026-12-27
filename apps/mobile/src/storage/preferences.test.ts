import { describe, expect, it } from '@jest/globals';

import { createPreferencesStore, type PreferenceValueStore } from './preferences';

class MemoryPreferences implements PreferenceValueStore {
  readonly values = new Map<string, string>();

  async getItem(key: string): Promise<string | null> {
    return this.values.get(key) ?? null;
  }

  async setItem(key: string, value: string): Promise<void> {
    this.values.set(key, value);
  }
}

describe('device preferences', () => {
  it('defaults haptics to enabled', async () => {
    const store = createPreferencesStore(new MemoryPreferences());

    await expect(store.read()).resolves.toEqual({ haptics: true });
  });

  it('persists a changed haptics setting', async () => {
    const storage = new MemoryPreferences();
    const store = createPreferencesStore(storage);

    await store.write({ haptics: false });

    await expect(store.read()).resolves.toEqual({ haptics: false });
  });

  it('ignores invalid preference data and restores the default', async () => {
    const storage = new MemoryPreferences();
    storage.values.set('ceki.preferences.v1', '{invalid');
    const store = createPreferencesStore(storage);

    await expect(store.read()).resolves.toEqual({ haptics: true });
  });
});
