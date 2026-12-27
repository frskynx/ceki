import type { UserView } from '@ceki/shared';

export interface StoredSession {
  token: string;
  user: UserView;
}

export interface SecureValueStore {
  getItemAsync(key: string): Promise<string | null>;
  setItemAsync(key: string, value: string): Promise<void>;
  deleteItemAsync(key: string): Promise<void>;
}

const SESSION_KEY = 'ceki.session.v1';
const GUEST_SESSION_KEY = 'ceki.guest-session.v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isUserView(value: unknown): value is UserView {
  return isRecord(value) && typeof value.id === 'string' &&
    (value.kind === 'guest' || value.kind === 'google') &&
    (value.guestId === null || typeof value.guestId === 'string') &&
    typeof value.displayName === 'string' &&
    (value.email === null || typeof value.email === 'string') &&
    (value.avatarUrl === null || typeof value.avatarUrl === 'string');
}

function isStoredSession(value: unknown): value is StoredSession {
  return isRecord(value) && typeof value.token === 'string' && value.token.length > 0 && isUserView(value.user);
}

export function createSessionStore(storage: SecureValueStore) {
  async function readKey(key: string): Promise<StoredSession | null> {
    const raw = await storage.getItemAsync(key);
    if (raw === null) return null;

    try {
      const parsed: unknown = JSON.parse(raw);
      if (isStoredSession(parsed)) return parsed;
    } catch {
      // Invalid secure data is discarded below.
    }

    await storage.deleteItemAsync(key);
    return null;
  }

  return {
    read(): Promise<StoredSession | null> {
      return readKey(SESSION_KEY);
    },
    async readGuest(): Promise<StoredSession | null> {
      const session = await readKey(GUEST_SESSION_KEY);
      if (session !== null && session.user.kind !== 'guest') {
        await storage.deleteItemAsync(GUEST_SESSION_KEY);
        return null;
      }
      return session;
    },
    async write(session: StoredSession): Promise<void> {
      await storage.setItemAsync(SESSION_KEY, JSON.stringify(session));
    },
    async writeGuest(session: StoredSession): Promise<void> {
      if (session.user.kind !== 'guest') throw new Error('Guest session storage only accepts guest users.');
      await storage.setItemAsync(GUEST_SESSION_KEY, JSON.stringify(session));
    },
    async clear(): Promise<void> {
      await storage.deleteItemAsync(SESSION_KEY);
    },
    async clearGuest(): Promise<void> {
      await storage.deleteItemAsync(GUEST_SESSION_KEY);
    },
  };
}
