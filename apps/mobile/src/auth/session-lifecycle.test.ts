import { describe, expect, it } from '@jest/globals';

import { ApiError } from '../api/client';
import { createSessionStore, type SecureValueStore, type StoredSession } from './session-store';
import { logoutAndRestoreGuest, resolveStoredSession, type SessionLifecycleApi } from './session-lifecycle';

class MemorySecureStore implements SecureValueStore {
  readonly values = new Map<string, string>();

  async getItemAsync(key: string): Promise<string | null> { return this.values.get(key) ?? null; }
  async setItemAsync(key: string, value: string): Promise<void> { this.values.set(key, value); }
  async deleteItemAsync(key: string): Promise<void> { this.values.delete(key); }
}

const guest: StoredSession = {
  token: 'guest-token',
  user: { id: 'guest-1', kind: 'guest', guestId: 'guest-id', displayName: 'Tamu', email: null, avatarUrl: null },
};
const google: StoredSession = {
  token: 'google-token',
  user: { id: 'google-1', kind: 'google', guestId: null, displayName: 'Ayu', email: 'ayu@example.test', avatarUrl: null },
};

function makeApi(overrides: Partial<SessionLifecycleApi> = {}): SessionLifecycleApi {
  return {
    baseUrl: 'https://ceki.example.test',
    async me() { throw new ApiError('unauthorized'); },
    async createGuest() { return guest; },
    async logout() {},
    ...overrides,
  };
}

describe('session lifecycle', () => {
  it('falls back to the persistent guest when a Google session expires', async () => {
    const store = createSessionStore(new MemorySecureStore());
    await store.write(google);
    await store.writeGuest(guest);
    const api = makeApi({
      async me(token) {
        if (token === guest.token) return guest.user;
        throw new ApiError('session_expired');
      },
    });

    const result = await resolveStoredSession(api, store);

    expect(result).toEqual({ session: guest, connected: true, error: null });
    await expect(store.read()).resolves.toEqual(guest);
    await expect(store.readGuest()).resolves.toEqual(guest);
  });

  it('replaces an invalid guest token with a new persistent guest', async () => {
    const store = createSessionStore(new MemorySecureStore());
    const replacement = { ...guest, token: 'replacement-token' };
    await store.write(guest);
    await store.writeGuest(guest);

    const result = await resolveStoredSession(makeApi({ async createGuest() { return replacement; } }), store);

    expect(result).toEqual({ session: replacement, connected: true, error: null });
    await expect(store.readGuest()).resolves.toEqual(replacement);
  });

  it('keeps a cached session available when the server is unreachable', async () => {
    const store = createSessionStore(new MemorySecureStore());
    await store.write(google);

    const result = await resolveStoredSession(makeApi({ async me() { throw new ApiError('network'); } }), store);

    expect(result.session).toEqual(google);
    expect(result.connected).toBe(false);
    expect(result.error?.code).toBe('network');
  });

  it('logs out of Google and restores the separate guest identity', async () => {
    const store = createSessionStore(new MemorySecureStore());
    const logoutTokens: string[] = [];
    await store.write(google);
    await store.writeGuest(guest);
    const api = makeApi({
      async me(token) {
        if (token === guest.token) return guest.user;
        throw new ApiError('unauthorized');
      },
      async logout(token) { logoutTokens.push(token); },
    });

    const result = await logoutAndRestoreGuest(google, api, store);

    expect(logoutTokens).toEqual([google.token]);
    expect(result).toEqual({ session: guest, connected: true, error: null });
    await expect(store.read()).resolves.toEqual(guest);
  });
});
