import { describe, expect, it } from 'vitest';
import { buildDeck } from './cards.js';
import { applyGameEvent, createPlayerEvent } from './match.js';
import { buildView } from './views.js';
import type { GameState } from './types.js';
import { completeDeck, parseCards, play, startTestGame, TEST_TIME } from './test-helpers.js';

function withTurn(
  state: GameState,
  patch: Partial<NonNullable<GameState['currentMatch']>['turn']>,
): GameState {
  const match = state.currentMatch;
  if (match === null) throw new Error('Test state has no active match.');
  return { ...state, currentMatch: { ...match, turn: { ...match.turn, ...patch } } };
}


describe('M8 rule amendments', () => {
  it('records the two manually selected Jago cards in a Discard draw event', () => {
    const state = startTestGame(3, completeDeck([
      '5s', '6s', '2d', '3d', '4d', '7d', '8d', '9d', '10d',
    ]));
    const match = state.currentMatch;
    if (match === null) throw new Error('Test state has no active match.');
    const prepared: GameState = {
      ...state,
      currentMatch: {
        ...match,
        discard: parseCards(['4s']),
        turn: { ...match.turn, number: 4 },
      },
    };

    const result = createPlayerEvent(prepared, 0, {
      type: 'draw_discard',
      target: parseCards(['4s'])[0]!,
      jago: [parseCards(['5s'])[0]!, parseCards(['6s'])[0]!],
    }, TEST_TIME);

    expect(result).toEqual({
      ok: true,
      value: {
        type: 'drew_from_discard',
        seat: 0,
        target: parseCards(['4s'])[0],
        jago: [parseCards(['5s'])[0]!, parseCards(['6s'])[0]!],
        at: TEST_TIME,
      },
    });
  });

  it('rejects a manually selected Jago pair that does not complete the target', () => {
    const state = startTestGame(3, completeDeck([
      '5s', '6s', '2d', '3d', '4d', '7d', '8d', '9d', '10d',
    ]));
    const match = state.currentMatch;
    if (match === null) throw new Error('Test state has no active match.');
    const prepared: GameState = {
      ...state,
      currentMatch: {
        ...match,
        discard: parseCards(['4s']),
        turn: { ...match.turn, number: 4 },
      },
    };

    expect(createPlayerEvent(prepared, 0, {
      type: 'draw_discard',
      target: parseCards(['4s'])[0]!,
      jago: [parseCards(['2d'])[0]!, parseCards(['3d'])[0]!],
    }, TEST_TIME)).toEqual({ ok: false, error: 'jago_invalid' });
  });

  it('allows lay_down outside the actor turn and leaves the turn unchanged', () => {
    const cards = parseCards(['2s', '3s', '4s']);
    const state = startTestGame(3, completeDeck([
      ...cards, '5d', '6d', '7d', '8d', '9d', '10d',
    ]));
    const prepared = withTurn(state, { seat: 1, phase: 'draw' });
    const event = createPlayerEvent(prepared, 0, { type: 'lay_down', group: cards }, TEST_TIME);

    expect(event).toEqual({
          ok: true,
          value: {
            type: 'laid_down',
            seat: 0,
            group: cards,
            turn: { number: 1, seat: 1, phase: 'draw' },
            at: TEST_TIME,
          },
        });
    if (!event.ok) throw new Error(`Expected lay_down to be valid, got ${event.error}.`);
    const applied = applyGameEvent(prepared, event.value);
    expect(applied.ok).toBe(true);
    if (!applied.ok || applied.value.currentMatch === null) throw new Error('lay_down was not applied.');
    expect(applied.value.currentMatch.table[0]).toEqual([cards]);
    expect(applied.value.currentMatch.hands[0]).not.toEqual(expect.arrayContaining(cards));
    expect(applied.value.currentMatch.turn).toEqual(prepared.currentMatch?.turn);

    const finalMatch = applied.value.currentMatch;
    const cardsInPlay = [
      ...finalMatch.deck,
      ...finalMatch.discard,
      ...Object.values(finalMatch.hands).flat(),
      ...Object.values(finalMatch.table).flat(2),
      ...(finalMatch.pending?.groups.flat() ?? []),
    ];
    expect(cardsInPlay).toHaveLength(52);
    expect(new Set(cardsInPlay).size).toBe(52);
    expect([...cardsInPlay].sort()).toEqual(buildDeck().sort());
  });

  it('allows the four-Ace Reel without an existing Seri', () => {
    const fourAces = parseCards(['As', 'Ah', 'Ad', 'Ac']);
    const state = startTestGame(3, completeDeck([
      ...fourAces, '2s', '3s', '4s', '5s', '6s',
    ]));

    expect(createPlayerEvent(state, 0, { type: 'lay_down', group: fourAces }, TEST_TIME).ok).toBe(true);
  });

  it('rejects a Reel lay_down before a Seri is active', () => {
    const reel = parseCards(['2s', '2h', '2d']);
    const state = startTestGame(3, completeDeck([
      ...reel, '3s', '4s', '5s', '6s', '7s', '8s',
    ]));

    expect(createPlayerEvent(state, 0, { type: 'lay_down', group: reel }, TEST_TIME))
      .toEqual({ ok: false, error: 'reel_needs_seri' });
  });

  it('rejects lay_down during the actor own arrange phase', () => {
    const cards = parseCards(['2s', '3s', '4s']);
    const state = startTestGame(3, completeDeck([
      ...cards, '5d', '6d', '7d', '8d', '9d', '10d',
    ]));
    const prepared = withTurn(state, { seat: 0, phase: 'arrange' });

    expect(createPlayerEvent(prepared, 0, { type: 'lay_down', group: cards }, TEST_TIME))
      .toEqual({ ok: false, error: 'wrong_phase' });
  });

  it('keeps pending groups private while retaining them in the owner view', () => {
    const cards = parseCards(['2s', '3s', '4s']);
    const initial = startTestGame(3, completeDeck([
      ...cards, '5d', '6d', '7d', '8d', '9d', '10d',
    ]));
    const drawn = play(initial, 0, { type: 'draw_deck' });
    const pending = play(drawn, 0, { type: 'table_set', groups: [cards] });
    const viewForOther = buildView({ state: pending, viewerSeat: 1 });
    const ownerView = buildView({ state: pending, viewerSeat: 0 });

    expect(viewForOther.players[0]).not.toHaveProperty('pending');
    expect(JSON.stringify(viewForOther)).not.toContain('2s');
    expect(ownerView.players[0]).toHaveProperty('pending', [cards]);
  });

  it('ends after the discard that follows the final Deck draw, naming that turn seat', () => {
    const state = startTestGame(3, completeDeck([
      '2s', '4s', '6d', '8d', '10d', '2h', '4h', '6h', '8h',
    ]));
    const match = state.currentMatch;
    if (match === null) throw new Error('Test state has no active match.');
    const prepared: GameState = {
      ...state,
      currentMatch: {
        ...match,
        deck: [parseCards(['3c'])[0]!],
        turn: { ...match.turn, number: 4 },
      },
    };

    const afterDraw = play(prepared, 0, { type: 'draw_deck' });
    const drawnCard = afterDraw.currentMatch?.hands[0]?.find((card) => card === parseCards(['3c'])[0]);
    if (drawnCard === undefined) throw new Error('Expected the final Deck card in the Hand.');
    const ended = play(afterDraw, 0, { type: 'discard', card: drawnCard });

    expect(ended.currentMatch?.status).toBe('ended');
    expect(ended.currentMatch?.endReason).toBe('deck_empty');
    expect(ended.currentMatch?.endSeat).toBe(0);
    expect(ended.currentMatch?.finisher).toBeNull();
  });
});
