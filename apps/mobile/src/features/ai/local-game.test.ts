import { applyGameEvent, buildDeck, createPlayerEvent, type CardId } from '@ceki/engine';
import { describe, expect, it } from '@jest/globals';

import {
  applyLocalAction,
  buildLocalServerView,
  chooseEasyBotAction,
  createLocalAiSession,
  localPlayers,
  startNextLocalMatch,
} from './local-game';

const AT = '2026-12-29T00:00:00.000Z';

function card(text: string): CardId {
  if (!/^(10|[A2-9JQK])[shdc]$/.test(text)) throw new Error(`Invalid card: ${text}`);
  return text as CardId;
}

function startSession() {
  const players = localPlayers(3, 'Ayu', (seat) => `Bot ${seat}`);
  const result = createLocalAiSession(players, () => 0, AT, () => buildDeck());
  if (!result.ok) throw new Error(result.error);
  return result.value;
}

describe('local AI easy game', () => {
  it('builds a human seat and bot seats with a private local server view', () => {
    const players = localPlayers(3, 'Ayu', (seat) => `Bot ${seat}`);
    expect(players.map(({ seat, name }) => ({ seat, name }))).toEqual([
      { seat: 0, name: 'Ayu' },
      { seat: 1, name: 'Bot 1' },
      { seat: 2, name: 'Bot 2' },
    ]);

    const session = startSession();
    const view = buildLocalServerView(session, 0, AT);
    expect(view.phase).toBe('playing');
    expect(view.roomCode).toBeNull();
    expect(view.turnDeadlineAt).toBeNull();
    expect(view.seats.map(({ controller }) => controller)).toEqual(['human', 'bot', 'bot']);
    expect(view.game?.players[0]?.hand).toHaveLength(9);
    expect(view.game?.players[1]?.hand).toBeUndefined();
    expect(view.game?.match?.turn.seat).toBe(0);
  });

  it('only lets the Easy bot draw from Deck and discard a random Hand card', () => {
    const session = startSession();
    let state = session.state;
    const humanDraw = createPlayerEvent(state, 0, { type: 'draw_deck' }, AT);
    if (!humanDraw.ok) throw new Error(humanDraw.error);
    const drawnState = applyGameEvent(state, humanDraw.value);
    if (!drawnState.ok) throw new Error(drawnState.error);
    state = drawnState.value;
    const drawn = state.currentMatch?.hands[0]?.at(-1);
    if (drawn === undefined) throw new Error('Missing drawn card.');
    const humanDiscard = createPlayerEvent(state, 0, { type: 'discard', card: drawn }, AT);
    if (!humanDiscard.ok) throw new Error(humanDiscard.error);
    const afterHuman = applyGameEvent(state, humanDiscard.value);
    if (!afterHuman.ok) throw new Error(afterHuman.error);
    state = afterHuman.value;

    expect(state.currentMatch?.turn.seat).toBe(1);
    expect(state.currentMatch?.turn.phase).toBe('draw');
    expect(chooseEasyBotAction(state, () => 0)).toEqual({ ok: true, value: { type: 'draw_deck' } });

    const botDrawEvent = createPlayerEvent(state, 1, { type: 'draw_deck' }, AT);
    if (!botDrawEvent.ok) throw new Error(botDrawEvent.error);
    const arranged = applyGameEvent(state, botDrawEvent.value);
    if (!arranged.ok) throw new Error(arranged.error);
    const botHand = arranged.value.currentMatch?.hands[1] ?? [];
    expect(chooseEasyBotAction(arranged.value, (length) => length - 1)).toEqual({
      ok: true,
      value: { type: 'discard', card: botHand.at(-1) },
    });
    expect(chooseEasyBotAction(arranged.value, () => 999)).toEqual({ ok: false, error: 'invalid_random' });
  });

  it('advances bot turns automatically after a human action without combos or Discard picks', () => {
    const session = startSession();
    const drawn = applyLocalAction(session, 0, { type: 'draw_deck' }, () => 0, AT);
    if (!drawn.ok) throw new Error(drawn.error);
    const hand = drawn.value.state.currentMatch?.hands[0] ?? [];
    const discarded = applyLocalAction(
      drawn.value,
      0,
      { type: 'discard', card: hand.at(-1)! },
      () => 0,
      AT,
    );
    if (!discarded.ok) throw new Error(discarded.error);

    expect(discarded.value.state.currentMatch?.turn.seat).toBe(0);
    expect(discarded.value.state.currentMatch?.turn.phase).toBe('draw');
    expect(discarded.value.state.status).toBe('active');
    const types = discarded.value.record.events.map((event) => event.type);
    expect(types[0]).toBe('match_started');
    expect(types.filter((type) => type === 'drew_from_deck')).toHaveLength(3);
    expect(types.filter((type) => type === 'discarded')).toHaveLength(3);
    expect(types).not.toContain('drew_from_discard');
    expect(types).not.toContain('table_set');
    expect(types).not.toContain('laid_down');
    expect(discarded.value.record.events.slice(3).map((event) => ('seat' in event ? event.seat : -1)))
      .toEqual([1, 1, 2, 2]);
  });

  it('rejects illegal human actions and next-match before the match ends', () => {
    const session = startSession();
    const wrongPhase = applyLocalAction(
      session,
      0,
      { type: 'discard', card: card('As') },
      () => 0,
      AT,
    );
    expect(wrongPhase).toEqual({ ok: false, error: 'wrong_phase' });
    expect(startNextLocalMatch(session, 0, () => 0, AT)).toEqual({ ok: false, error: 'match_not_ended' });
  });
});
