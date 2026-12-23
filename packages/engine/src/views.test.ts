import { describe, expect, it } from 'vitest';
import fixture from '../../../fixtures/matches/01-ceki-trap.json' with { type: 'json' };
import { buildDeck } from './cards.js';
import { buildView } from './views.js';
import type { FixtureAction } from './test-helpers.js';
import { completeDeck, parseCards, play, playFixtureAction, startTestGame } from './test-helpers.js';

function finishFixture(): ReturnType<typeof startTestGame> {
  const deck = completeDeck(fixture.deckPrefix);
  let state = startTestGame(3, deck);
  for (const action of fixture.actions as FixtureAction[]) state = playFixtureAction(state, action);
  return state;
}

function withDiscardTarget(state: ReturnType<typeof startTestGame>): ReturnType<typeof startTestGame> {
  const match = state.currentMatch;
  if (match === null) throw new Error('Test state has no active match.');
  return {
    ...state,
    currentMatch: {
      ...match,
      discard: parseCards(['4s']),
      turn: { ...match.turn, number: 4 },
    },
  };
}

describe('buildView', () => {
  it('shows only the viewer Hand while the match is running', () => {
    const state = startTestGame(3, completeDeck(fixture.deckPrefix));
    const view = buildView({ state, viewerSeat: 0 });
    const serialized = JSON.stringify(view);

    expect(view.viewer).toEqual({ seat: 0, playerId: 'player-0' });
    expect(view.players[0]?.hand).toHaveLength(9);
    expect(view.players[1]?.hand).toBeUndefined();
    expect(view.players[1]?.handCount).toBe(9);
    expect(serialized).not.toContain('sessionId');
    expect(serialized).not.toContain('pendingTrap');
    expect(serialized).not.toContain('pairs');
    expect(view.match).not.toHaveProperty('deck');
  });

  it('keeps pending groups private to their owner', () => {
    const cards = parseCards(['2s', '3s', '4s']);
    const initial = startTestGame(3, completeDeck([
      ...cards, '5d', '6d', '7d', '8d', '9d', '10d',
    ]));
    const pending = play(play(initial, 0, { type: 'draw_deck' }), 0, { type: 'table_set', groups: [cards] });
    const ownerView = buildView({ state: pending, viewerSeat: 0 });
    const otherView = buildView({ state: pending, viewerSeat: 1 });

    expect(ownerView.players[0]).toHaveProperty('pending', [cards]);
    expect(otherView.players[0]).not.toHaveProperty('pending');
    expect(JSON.stringify(otherView)).not.toContain('2s');
    expect(otherView.players[0]).not.toHaveProperty('pending');
  });

  it('sends selected Jago and Discard metadata only to the current player', () => {
    const initial = withDiscardTarget(startTestGame(3, completeDeck([
      '5s', '6s', '2d', '3d', '4d', '7d', '8d', '9d', '10d',
    ])));
    const drawn = play(initial, 0, {
      type: 'draw_discard',
      target: parseCards(['4s'])[0]!,
      jago: [parseCards(['5s'])[0]!, parseCards(['6s'])[0]!],
    });
    const ownerView = buildView({ state: drawn, viewerSeat: 0 });
    const otherView = buildView({ state: drawn, viewerSeat: 1 });

    expect(ownerView.match?.turn.draw).toEqual({
      kind: 'discard', target: '4s', jago: ['5s', '6s'], above: [],
    });
    expect(otherView.match?.turn).not.toHaveProperty('draw');
    expect(JSON.stringify(otherView)).not.toContain('5s');
    expect(JSON.stringify(otherView)).not.toContain('6s');
  });

  it('shows every Hand only after the match ends', () => {
    const state = finishFixture();
    const view = buildView({ state, viewerSeat: 0 });

    expect(view.match?.status).toBe('ended');
    expect(view.players.every(({ hand }) => Array.isArray(hand))).toBe(true);
    expect(JSON.stringify(view)).not.toContain('pendingTrap');
    expect(JSON.stringify(view)).not.toContain('pairs');
  });

  it('sends the viewer Hand in canonical deck order', () => {
    const deck = completeDeck(['Kc', 'As', '2s', '10h', '3d', '5c', 'Ah', '2c', '10s']);
    const state = startTestGame(3, deck);
    const hand = state.currentMatch?.hands[0] ?? [];
    const view = buildView({ state, viewerSeat: 0 });

    expect(view.players[0]?.hand).toEqual(buildDeck().filter((card) => hand.includes(card)));
  });
});
