import { describe, expect, it, jest } from '@jest/globals';

import { ApiError, createApiClient } from './client';

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    async json() { return body; },
  } as unknown as Response;
}

const historyGame = {
  gameId: 'g1',
  position: 1,
  winnerName: 'Ayu',
  players: [{ seat: 0, name: 'Ayu' }, { seat: 1, name: 'Rina' }],
  matches: [{
    matchIndex: 1,
    scores: [
      { seat: 0, combo: 10, finisher: 5, unmatched: 0, trap: 0, explosion: 0, total: 15 },
      { seat: 1, combo: 0, finisher: 0, unmatched: -2, trap: 0, explosion: 0, total: -2 },
    ],
  }],
  endedAt: '2026-12-29T00:00:00.000Z',
  source: 'custom_room',
};

describe('api client history and ready-next', () => {
  it('posts ready-next with the bearer token', async () => {
    const fetcher = jest.fn(async () => jsonResponse({ ok: true })) as unknown as typeof fetch;
    const client = createApiClient('https://ceki.example.test', fetcher);
    await client.readyNext('token-1');
    expect(fetcher).toHaveBeenCalledTimes(1);
    const [url, init] = (fetcher as unknown as jest.Mock).mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://ceki.example.test/api/game/ready-next');
    expect(init.method).toBe('POST');
    expect((init.headers as Record<string, string>).authorization).toBe('Bearer token-1');
  });

  it('decodes a history detail and rejects malformed payloads', async () => {
    const fetcher = jest.fn(async () => jsonResponse({ ok: true, game: historyGame })) as unknown as typeof fetch;
    const client = createApiClient('https://ceki.example.test', fetcher);
    await expect(client.historyDetail('token-1', 'g/1')).resolves.toEqual(historyGame);
    const [url] = (fetcher as unknown as jest.Mock).mock.calls[0] as [string];
    expect(url).toBe('https://ceki.example.test/api/history/g%2F1');

    const badFetcher = jest.fn(async () => jsonResponse({
      ok: true,
      game: { ...historyGame, matches: [{ matchIndex: 1, scores: [{ seat: 0 }] }] },
    })) as unknown as typeof fetch;
    const badClient = createApiClient('https://ceki.example.test', badFetcher);
    await expect(badClient.historyDetail('token-1', 'g1')).rejects.toBeInstanceOf(ApiError);
  });
});
