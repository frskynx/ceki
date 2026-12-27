import { describe, expect, it } from '@jest/globals';

import { createSessionStore, type SecureValueStore } from './session-store';

class MemorySecureStore implements SecureValueStore {
  readonly values = new Map<string, string>();

  async getItemAsync(key: string): Promise<string | null> {
    return this.values.get(key) ?? null;
  }

  async setItemAsync(key: string, value: string): Promise<void> {
    this.values.set(key, value);
  }

  async deleteItemAsync(key: string): Promise<void> {
    this.values.delete(key);
  }
}

const guestSession = {
  token: 'test-session-token',
  user: {
    id: 'guest-1',
    kind: 'guest' as const,
    guestId: 'guest-id',
    displayName: 'Tamu',
    email: null,
    avatarUrl: null,
  },
};

describe('session store', () => {
  it('persists a session and restores the same user', async () => {
    const storage = new MemorySecureStore();
    const store = createSessionStore(storage);

    await store.write(guestSession);

    await expect(store.read()).resolves.toEqual(guestSession);
  });

  it('clears malformed stored data instead of returning it', async () => {
    const storage = new MemorySecureStore();
    const store = createSessionStore(storage);
    storage.values.set('ceki.session.v1', '{invalid');

    await expect(store.read()).resolves.toBeNull();
    expect(storage.values.size).toBe(0);
  });

  it('keeps a guest session separate from the active Google session', async () => {
    const storage = new MemorySecureStore();
    const store = createSessionStore(storage);
    const googleSession = {
      token: 'google-session-token',
      user: {
        id: 'google-1',
        kind: 'google' as const,
        guestId: null,
        displayName: 'Ayu',
        email: 'ayu@example.test',
        avatarUrl: null,
      },
    };

    await store.writeGuest(guestSession);
    await store.write(googleSession);

    await expect(store.read()).resolves.toEqual(googleSession);
    await expect(store.readGuest()).resolves.toEqual(guestSession);

    await store.clear();

    await expect(store.read()).resolves.toBeNull();
    await expect(store.readGuest()).resolves.toEqual(guestSession);
  });
});
