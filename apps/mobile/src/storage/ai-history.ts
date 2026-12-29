import type { GameRecord } from '@ceki/engine';
import type { UserView } from '@ceki/shared';

export interface LocalAiHistoryEntry {
  schemaVersion: 1;
  endedAt: string;
  record: GameRecord;
}

export interface AiHistoryValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

export interface AiHistoryStore {
  read(identity: string): Promise<LocalAiHistoryEntry[]>;
  save(identity: string, record: GameRecord, endedAt: string): Promise<void>;
}

const HISTORY_PREFIX = 'ceki.ai-history.v1:';
const MAX_ENTRIES = 30;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isEntry(value: unknown): value is LocalAiHistoryEntry {
  if (!isRecord(value) || value.schemaVersion !== 1 || typeof value.endedAt !== 'string') return false;
  if (!isRecord(value.record)) return false;
  const record = value.record;
  if (record.schemaVersion !== 1 || typeof record.gameId !== 'string' || typeof record.createdAt !== 'string') return false;
  if (!Array.isArray(record.players) || !Array.isArray(record.events)) return false;
  if (!record.players.every((player) =>
    isRecord(player) && Number.isInteger(player.seat) && typeof player.playerId === 'string' && typeof player.name === 'string')) {
    return false;
  }
  return record.events.every((event) => isRecord(event) && typeof event.type === 'string' && typeof event.at === 'string');
}

function parseEntries(raw: string | null): LocalAiHistoryEntry[] {
  if (raw === null) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isEntry);
  } catch {
    return [];
  }
}

export function historyIdentityKey(user: UserView | null): string {
  if (user === null) return 'guest:local-device';
  if (user.kind === 'guest') return `guest:${user.guestId ?? user.id}`;
  return `google:${user.id}`;
}

export function createAiHistoryStore(storage: AiHistoryValueStore): AiHistoryStore {
  function keyFor(identity: string): string {
    return `${HISTORY_PREFIX}${encodeURIComponent(identity)}`;
  }

  return {
    async read(identity: string): Promise<LocalAiHistoryEntry[]> {
      return parseEntries(await storage.getItem(keyFor(identity)));
    },
    async save(identity: string, record: GameRecord, endedAt: string): Promise<void> {
      const existing = parseEntries(await storage.getItem(keyFor(identity)));
      if (existing.some((entry) => entry.record.gameId === record.gameId)) return;
      const entry: LocalAiHistoryEntry = { schemaVersion: 1, endedAt, record };
      const next = [entry, ...existing].slice(0, MAX_ENTRIES);
      await storage.setItem(keyFor(identity), JSON.stringify(next));
    },
  };
}
