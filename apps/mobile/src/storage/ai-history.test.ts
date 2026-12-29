import type { GameRecord } from '@ceki/engine';
import type { UserView } from '@ceki/shared';
import { describe, expect, it } from '@jest/globals';

import { createAiHistoryStore, historyIdentityKey } from './ai-history';

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    values,
    async getItem(key: string): Promise<string | null> { return values.get(key) ?? null; },
    async setItem(key: string, value: string): Promise<void> { values.set(key, value); },
  };
}

function record(gameId: string): GameRecord {
  return { schemaVersion: 1, gameId, createdAt: '2026-12-29T00:00:00.000Z', players: [], events: [] };
}

describe('local AI history storage', () => {
  it('keys history per identity without merging guests into Google accounts', () => {
    const guest: UserView = { id: 'u1', kind: 'guest', guestId: 'g1', displayName: 'Tamu', email: null, avatarUrl: null };
    const google: UserView = { id: 'u2', kind: 'google', guestId: null, displayName: 'Ayu', email: 'a@example.test', avatarUrl: null };
    expect(historyIdentityKey(null)).toBe('guest:local-device');
    expect(historyIdentityKey(guest)).toBe('guest:g1');
    expect(historyIdentityKey(google)).toBe('google:u2');
  });

  it('saves, deduplicates by game id, and keeps newest entries first', async () => {
    const storage = memoryStorage();
    const store = createAiHistoryStore(storage);
    await store.save('guest:g1', record('g1'), '2026-12-29T01:00:00.000Z');
    await store.save('guest:g1', record('g2'), '2026-12-29T02:00:00.000Z');
    await store.save('guest:g1', record('g1'), '2026-12-29T03:00:00.000Z');
    const entries = await store.read('guest:g1');
    expect(entries.map((entry) => entry.record.gameId)).toEqual(['g2', 'g1']);
    expect(await store.read('google:u2')).toEqual([]);
  });

  it('ignores corrupted data', async () => {
    const storage = memoryStorage();
    const store = createAiHistoryStore(storage);
    storage.values.set(`ceki.ai-history.v1:${encodeURIComponent('guest:g1')}`, '{not json');
    expect(await store.read('guest:g1')).toEqual([]);
    storage.values.set(`ceki.ai-history.v1:${encodeURIComponent('guest:g1')}`, JSON.stringify([{ schemaVersion: 1 }]));
    expect(await store.read('guest:g1')).toEqual([]);
  });
});
