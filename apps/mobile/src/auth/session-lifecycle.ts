import type { ApiClient } from '../api/client';
import { ApiError } from '../api/client';
import type { UserView } from '@ceki/shared';

import type { StoredSession } from './session-store';

export interface SessionLifecycleStore {
  read(): Promise<StoredSession | null>;
  readGuest(): Promise<StoredSession | null>;
  write(session: StoredSession): Promise<void>;
  writeGuest(session: StoredSession): Promise<void>;
  clear(): Promise<void>;
  clearGuest(): Promise<void>;
}

export type SessionLifecycleApi = Pick<ApiClient, 'baseUrl' | 'me' | 'createGuest' | 'logout'>;

export interface SessionLifecycleResult {
  session: StoredSession | null;
  connected: boolean;
  error: ApiError | null;
}

function toApiError(error: unknown): ApiError {
  return error instanceof ApiError ? error : new ApiError('network');
}

function isInvalidSession(error: unknown): boolean {
  return error instanceof ApiError && (error.code === 'unauthorized' || error.code === 'session_expired');
}

async function refreshSession(
  cached: StoredSession,
  api: SessionLifecycleApi,
  store: SessionLifecycleStore,
): Promise<StoredSession> {
  const user: UserView = await api.me(cached.token);
  const refreshed = { token: cached.token, user };
  await store.write(refreshed);
  if (user.kind === 'guest') await store.writeGuest(refreshed);
  return refreshed;
}

export async function resolveStoredSession(
  api: SessionLifecycleApi,
  store: SessionLifecycleStore,
): Promise<SessionLifecycleResult> {
  let cached: StoredSession | null = null;
  let cachedGuest: StoredSession | null = null;
  try {
    cached = await store.read();
  } catch {
    cached = null;
  }
  try {
    cachedGuest = await store.readGuest();
  } catch {
    cachedGuest = null;
  }

  if (api.baseUrl.length === 0) {
    return { session: cached ?? cachedGuest, connected: false, error: new ApiError('network') };
  }

  if (cached !== null) {
    try {
      const session = await refreshSession(cached, api, store);
      return { session, connected: true, error: null };
    } catch (error) {
      if (!isInvalidSession(error)) {
        return { session: cached, connected: false, error: toApiError(error) };
      }
      try {
        await store.clear();
        if (cached.user.kind === 'guest' && cachedGuest?.token === cached.token) {
          await store.clearGuest();
          cachedGuest = null;
        }
      } catch {
        // The invalid session is not used again in this process.
      }
    }
  }

  if (cachedGuest !== null) {
    try {
      const session = await refreshSession(cachedGuest, api, store);
      await store.writeGuest(session);
      return { session, connected: true, error: null };
    } catch (error) {
      if (!isInvalidSession(error)) {
        return { session: cachedGuest, connected: false, error: toApiError(error) };
      }
      try {
        await store.clearGuest();
      } catch {
        // A new guest session will replace the invalid token.
      }
    }
  }

  try {
    const guest = await api.createGuest();
    await store.write(guest);
    await store.writeGuest(guest);
    return { session: guest, connected: true, error: null };
  } catch (error) {
    return { session: null, connected: false, error: toApiError(error) };
  }
}

export async function logoutAndRestoreGuest(
  current: StoredSession | null,
  api: SessionLifecycleApi,
  store: SessionLifecycleStore,
): Promise<SessionLifecycleResult> {
  if (current !== null) {
    try {
      await api.logout(current.token);
    } catch {
      // Local logout still proceeds when the server is unavailable.
    }
  }

  try {
    await store.clear();
  } catch (error) {
    return { session: null, connected: false, error: toApiError(error) };
  }

  return resolveStoredSession(api, store);
}
