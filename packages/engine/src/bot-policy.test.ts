import { describe, expect, it } from 'vitest';
import { chooseReplacementAction } from './bot-policy.js';
import { completeDeck, play, startTestGame } from './test-helpers.js';

describe('replacement bot policy', () => {
  it('draws from the Deck on its draw phase', () => {
    const state = startTestGame(3, completeDeck([]));

    expect(chooseReplacementAction(state, () => 0)).toEqual({
      ok: true,
      value: { type: 'draw_deck' },
    });
  });

  it('discards one injected-random Hand card after drawing from the Deck', () => {
    const state = play(startTestGame(3, completeDeck([])), 0, { type: 'draw_deck' });
    const hand = state.currentMatch?.hands[0] ?? [];

    expect(chooseReplacementAction(state, (length) => length - 1)).toEqual({
      ok: true,
      value: { type: 'discard', card: hand.at(-1) },
    });
  });

  it('rejects an out-of-range random index without making a move', () => {
    const state = play(startTestGame(3, completeDeck([])), 0, { type: 'draw_deck' });

    expect(chooseReplacementAction(state, () => 999)).toEqual({ ok: false, error: 'invalid_random' });
  });
});
