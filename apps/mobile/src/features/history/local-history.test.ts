import { describe, expect, it } from '@jest/globals';

import type { LocalAiHistoryEntry } from '../../storage/ai-history';
import { finishedLocalAiRecord } from './history-fixture';
import { localHistoryDetail, localHistoryList } from './local-history';

function entry(): LocalAiHistoryEntry {
  return {
    schemaVersion: 1,
    endedAt: '2026-12-29T05:00:00.000Z',
    record: finishedLocalAiRecord(),
  };
}

describe('local AI history derivation', () => {
  it('derives a winner-only list item and match detail from the stored event log', () => {
    const item = localHistoryList([entry()]);
    expect(item).toHaveLength(1);
    expect(item[0]).toMatchObject({
      gameId: 'local-2026-12-29T00:00:00.000Z',
      position: 1,
      playerName: 'Ayu',
      coPlayers: ['Bot 1', 'Bot 2'],
      endedAt: '2026-12-29T05:00:00.000Z',
      source: 'ai_local',
    });
    const detail = localHistoryDetail(entry());
    expect(detail).not.toBeNull();
    expect(detail?.winnerName).toBe('Ayu');
    expect(detail?.players).toEqual([
      { seat: 0, name: 'Ayu' },
      { seat: 1, name: 'Bot 1' },
      { seat: 2, name: 'Bot 2' },
    ]);
    expect(detail?.matches.length).toBeGreaterThan(0);
    expect(detail?.matches[0]?.scores).toHaveLength(3);
    expect(detail?.matches[0]?.scores.every((score) => typeof score.total === 'number')).toBe(true);
  });

  it('drops unfinished records from history', () => {
    const record = finishedLocalAiRecord();
    const unfinished = { ...record, events: record.events.slice(0, 2) };
    expect(localHistoryList([{ schemaVersion: 1, endedAt: '2026-12-29T05:00:00.000Z', record: unfinished }])).toEqual([]);
  });
});
