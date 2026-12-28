import { describe, expect, it } from '@jest/globals';

import { decodeServerView, secondsRemainingFromDeadline } from './server-view';

function baseView() {
  return {
    phase: 'playing',
    roomCode: '7K2P',
    viewerSeat: 0,
    seats: [{
      seat: 0,
      playerId: 'player-0',
      name: 'Ayu',
      ready: true,
      readyNext: false,
      connected: true,
      controller: 'human',
    }],
    countdownEndsAt: null,
    turnDeadlineAt: '2026-12-23T00:01:30.000Z',
    serverTime: '2026-12-23T00:00:00.000Z',
    game: {
      phase: 'in_game',
      viewer: { seat: 0, playerId: 'player-0' },
      status: 'active',
      players: [{
        seat: 0,
        playerId: 'player-0',
        name: 'Ayu',
        handCount: 3,
        hand: ['2s', '3s', '4s'],
        table: [],
        pending: [],
        ceki: false,
      }],
      match: {
        matchIndex: 1,
        status: 'running',
        endReason: null,
        endSeat: null,
        finisher: null,
        deckCount: 30,
        discard: ['5h'],
        turn: {
          number: 3,
          seat: 0,
          phase: 'arrange',
          draw: { kind: 'discard', target: '5h', jago: ['2s', '3s'], above: ['6h'] },
        },
        scores: null,
      },
      totals: { 0: 12 },
      reachedAt: { 0: 0 },
      totalsPrev: { 0: 0 },
      overtaken: [],
      winnerSeat: null,
    },
  };
}

describe('server view decoder', () => {
  it('decodes the full game view and drops unknown fields', () => {
    const value = baseView();
    const withSecrets = { ...value, secretHost: 'hidden', game: { ...value.game, secretDeck: ['As'] } };
    const decoded = decodeServerView(withSecrets);
    expect(decoded).not.toBeNull();
    expect(decoded?.phase).toBe('playing');
    expect(decoded?.game?.match?.turn.draw).toEqual({
      kind: 'discard',
      target: '5h',
      jago: ['2s', '3s'],
      above: ['6h'],
    });
    expect(decoded?.game?.players[0]?.hand).toEqual(['2s', '3s', '4s']);
    expect(decoded?.game?.players[0]?.pending).toEqual([]);
    expect(JSON.stringify(decoded)).not.toContain('secret');
  });

  it('rejects malformed card and state payloads', () => {
    const value = baseView();
    expect(decodeServerView({ ...value, seats: [{ ...value.seats[0], controller: 'robot' }] })).toBeNull();
    expect(decodeServerView({
      ...value,
      game: { ...value.game, players: [{ ...value.game.players[0], table: [['not-a-card']] }] },
    })).toBeNull();
    expect(decodeServerView({
      ...value,
      game: {
        ...value.game,
        match: { ...value.game.match, turn: { ...value.game.match.turn, draw: { kind: 'discard', target: '5h', jago: ['2s'], above: [] } } },
      },
    })).toBeNull();
    expect(decodeServerView({ ...value, takeoverChallenge: 123 })).toBeNull();
  });

  it('keeps takeover challenge when present', () => {
    const decoded = decodeServerView({ ...baseView(), takeoverChallenge: 'A1B2' });
    expect(decoded?.takeoverChallenge).toBe('A1B2');
    const without = decodeServerView(baseView());
    expect(without).not.toHaveProperty('takeoverChallenge');
  });

  it('derives remaining time from the server deadline and receive time', () => {
    const serverTime = '2026-12-23T00:00:00.000Z';
    const deadline = '2026-12-23T00:01:30.000Z';
    const receivedAt = Date.parse(serverTime);
    expect(secondsRemainingFromDeadline(deadline, serverTime, receivedAt, receivedAt)).toBe(90);
    expect(secondsRemainingFromDeadline(deadline, serverTime, receivedAt, receivedAt + 1_100)).toBe(89);
    expect(secondsRemainingFromDeadline(deadline, serverTime, receivedAt, receivedAt + 90_000)).toBe(0);
    expect(secondsRemainingFromDeadline(null, serverTime, receivedAt, receivedAt)).toBe(0);
  });
});
