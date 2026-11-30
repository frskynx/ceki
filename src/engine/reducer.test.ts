import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../shared/types.js';
import { createInitialGameState } from './game.js';
import { applyGameEvent, createPlayerEvent } from './match.js';
import { reduceGame } from './reducer.js';
import { completeDeck, parseCards, testPlayers, TEST_TIME, startTestGame } from './test-helpers.js';

describe('reduceGame', () => {
  it('rebuilds identical match state from the event log', () => {
    const players = testPlayers(3);
    const deck = completeDeck([]);
    const initialResult = createInitialGameState(players);
    if (!initialResult.ok) throw new Error(initialResult.error);
    const initial = initialResult.value;
    const drawnCard = deck[27]!;
    const start: GameEvent = { type: 'match_started', matchIndex: 1, starterSeat: 0, deck, at: TEST_TIME };
    const draw: GameEvent = { type: 'drew_from_deck', seat: 0, at: TEST_TIME };
    const discard: GameEvent = { type: 'discarded', seat: 0, card: drawnCard, at: TEST_TIME };
    const record = { players, events: [start, draw, discard] };
    const replayed = reduceGame(record);

    expect(replayed.ok).toBe(true);
    if (!replayed.ok) throw new Error(replayed.error);

    let applied = initial;
    for (const event of [start, draw, discard]) {
      const next = applyGameEvent(applied, event);
      if (!next.ok) throw new Error(next.error);
      applied = next.value;
    }
    expect(replayed.value).toEqual(applied);
  });

  it('rejects invalid events instead of producing a changed state', () => {
    const state = startTestGame(3, completeDeck([]));
    const invalid = createPlayerEvent(state, 0, {
      type: 'discard',
      card: parseCards(['As'])[0]!,
    }, TEST_TIME);
    expect(invalid).toEqual({ ok: false, error: 'wrong_phase' });

    const direct = applyGameEvent(state, {
      type: 'discarded',
      seat: 0,
      card: parseCards(['As'])[0]!,
      at: TEST_TIME,
    });
    expect(direct).toEqual({ ok: false, error: 'wrong_phase' });
    expect(state.currentMatch?.turn.phase).toBe('draw');
  });
});
