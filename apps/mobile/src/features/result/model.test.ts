import type { CardId, GameState, GameView, MatchScore, PublicSeatView } from '@ceki/engine';
import { describe, expect, it } from '@jest/globals';

import { resultModelFromState, resultModelFromView, scoreTrapEntries } from './model';

function card(id: string): CardId {
  return id as CardId;
}

function score(seat: number, total: number, overrides: Partial<MatchScore> = {}): MatchScore {
  return {
    seat,
    combo: 0,
    finisher: 0,
    unmatched: 0,
    trap: 0,
    explosion: 0,
    total,
    groupedHand: [],
    unmatchedHand: [],
    trapCards: [],
    ...overrides,
  };
}

function player(seat: number, name: string, extra: Partial<PublicSeatView> = {}): PublicSeatView {
  return {
    seat,
    playerId: `p${seat}`,
    name,
    handCount: 0,
    table: [],
    ceki: false,
    ...extra,
  };
}

function activeView(): GameView {
  return {
    phase: 'in_game',
    viewer: { seat: 0, playerId: 'p0' },
    status: 'active',
    players: [
      player(0, 'Ayu', { hand: [card('5h')] }),
      player(1, 'Rina', { hand: [card('9c')], table: [[card('2s'), card('3s'), card('4s')]] }),
      player(2, 'Dedi', { hand: [card('Kd')] }),
      player(3, 'Budi', { hand: [card('7s'), card('8s')] }),
    ],
    match: {
      matchIndex: 2,
      status: 'ended',
      endReason: 'ceki',
      endSeat: 1,
      finisher: card('9c'),
      deckCount: 0,
      discard: [card('9c')],
      turn: { number: 5, seat: 1, phase: 'arrange' },
      scores: [
        score(0, -1, { combo: 6, trap: -5, unmatched: -2, unmatchedHand: [card('5h')], trapCards: [card('7s')], groupedHand: [[card('6h')]] }),
        score(1, 11, { combo: 6, finisher: 5 }),
        score(2, 12, { combo: 12, groupedHand: [[card('2c'), card('3c'), card('4c'), card('5c')]] }),
        score(3, -5, { unmatched: -5, unmatchedHand: [card('7s'), card('8s')] }),
      ],
    },
    totals: { 0: 34, 1: 59, 2: 24, 3: 0 },
    reachedAt: { 0: 1, 1: 2, 2: 2, 3: 2 },
    totalsPrev: { 0: 35, 1: 48, 2: 12, 3: 22 },
    overtaken: [3],
    winnerSeat: null,
  };
}

function finishedView(): GameView {
  return {
    phase: 'in_game',
    viewer: { seat: 1, playerId: 'p1' },
    status: 'finished',
    players: [
      player(0, 'Ayu', { hand: [] }),
      player(1, 'Rina', { hand: [card('9c')] }),
    ],
    match: {
      matchIndex: 3,
      status: 'ended',
      endReason: 'ceki',
      endSeat: 1,
      finisher: card('9c'),
      deckCount: 5,
      discard: [card('9c')],
      turn: { number: 9, seat: 1, phase: 'arrange' },
      scores: [
        score(0, 10, { combo: 10 }),
        score(1, 15, { combo: 10, finisher: 5 }),
      ],
    },
    totals: { 0: 80, 1: 108 },
    reachedAt: { 0: 2, 1: 3 },
    totalsPrev: { 0: 70, 1: 93 },
    overtaken: [],
    winnerSeat: 1,
  };
}

describe('result model', () => {
  it('derives rank, leader, overtaken name, and trap entries from a game view', () => {
    const model = resultModelFromView(activeView(), 0);
    expect(model).not.toBeNull();
    if (model === null) return;
    expect(model.finished).toBe(false);
    expect(model.leaderSeat).toBe(1);
    expect(model.players.map((entry) => entry.name)).toEqual(['Rina', 'Ayu', 'Dedi', 'Budi']);
    expect(model.players.map((entry) => entry.rank)).toEqual([1, 2, 3, 4]);
    const budi = model.players.find((entry) => entry.seat === 3);
    expect(budi?.isOvertaken).toBe(true);
    expect(budi?.overtakenBy).toBe('Dedi');
    expect(model.players.find((entry) => entry.seat === 0)?.isSelf).toBe(true);
    expect(model.finisherCard).toBe('9c');
    expect(scoreTrapEntries(model)).toEqual([{ card: '7s', seat: 0, name: 'Ayu', value: -5 }]);
  });

  it('marks a finished game champion and keeps the finisher only on Ceki wins', () => {
    const finished = resultModelFromView(finishedView(), 1);
    expect(finished?.finished).toBe(true);
    expect(finished?.winnerSeat).toBe(1);
    expect(finished?.leaderSeat).toBe(1);
    expect(finished?.finisherCard).toBe('9c');

    const exploded = resultModelFromView({
      ...activeView(),
      match: { ...activeView().match!, endReason: 'explosion', finisher: card('9c') },
    }, 0);
    expect(exploded?.finisherCard).toBeNull();
  });

  it('derives the same shape from a local GameState', () => {
    const state: GameState = {
      status: 'finished',
      seats: [
        { seat: 0, playerId: 'local-human', name: 'Ayu' },
        { seat: 1, playerId: 'local-bot-1', name: 'Bot 1' },
      ],
      matches: [{
        matchIndex: 1,
        endReason: 'ceki',
        endSeat: 0,
        finisher: card('9c'),
        scores: [score(0, 108, { combo: 100, finisher: 8 }), score(1, 0)],
        overtaken: [],
      }],
      currentMatch: {
        matchIndex: 1,
        deck: [],
        discard: [card('9c')],
        hands: { 0: [], 1: [card('2s')] },
        table: { 0: [[card('As'), card('Ah'), card('Ad'), card('Ac')]], 1: [] },
        pending: null,
        turn: { number: 1, seat: 0, phase: 'arrange', draw: null, drewLastDeckCard: false },
        status: 'ended',
        endReason: 'ceki',
        endSeat: 0,
        finisher: card('9c'),
        traps: [],
        ceki: { 0: true, 1: false },
        pendingTrap: null,
      },
      totals: { 0: 108, 1: 0 },
      reachedAt: { 0: 1, 1: 0 },
      totalsPrev: { 0: 0, 1: 0 },
      overtaken: [],
      winnerSeat: 0,
    };
    const model = resultModelFromState(state, 0);
    expect(model?.finished).toBe(true);
    expect(model?.players[0]?.name).toBe('Ayu');
    expect(model?.players[0]?.table).toEqual([[card('As'), card('Ah'), card('Ad'), card('Ac')]]);
    expect(model?.finisherCard).toBe('9c');
  });
});
