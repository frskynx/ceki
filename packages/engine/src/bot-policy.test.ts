import { describe, expect, it } from 'vitest';
import { chooseReplacementAction } from './bot-policy.js';
import { completeDeck, parseCards, play, startTestGame } from './test-helpers.js';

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

  it('chooses a discard after timeout exposes the required Jago group', () => {
    const initial = startTestGame(3, completeDeck([
      '2s', '3s', '5d', '6d', '7d', '8d', '9d', '10d', 'Jh', 'Qh', 'Kh', 'Ah', '2h', '3h',
    ]));
    const match = initial.currentMatch;
    if (match === null) throw new Error('Test state has no active match.');
    const prepared = {
      ...initial,
      currentMatch: {
        ...match,
        discard: parseCards(['4s']),
        turn: { ...match.turn, number: 4 },
      },
    };
    const [jagoA, jagoB, target] = parseCards(['2s', '3s', '4s']);
    const drawn = play(prepared, 0, { type: 'draw_discard', target: target!, jago: [jagoA!, jagoB!] });
    expect(chooseReplacementAction(drawn, () => 0)).toEqual({ ok: false, error: 'wrong_phase' });
    const arranged = play(drawn, 0, { type: 'table_set', groups: [[jagoA!, jagoB!, target!]] });
    const eligibleHand = arranged.currentMatch?.hands[0] ?? [];

    expect(chooseReplacementAction(arranged, () => 0)).toEqual({
      ok: true,
      value: { type: 'discard', card: eligibleHand[0] },
    });
  });

  it('rejects an out-of-range random index without making a move', () => {
    const state = play(startTestGame(3, completeDeck([])), 0, { type: 'draw_deck' });

    expect(chooseReplacementAction(state, () => 999)).toEqual({ ok: false, error: 'invalid_random' });
  });
});
