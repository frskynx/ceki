import { describe, expect, it } from 'vitest';
import ceKiTrapFixture from '../../fixtures/matches/01-ceki-trap.json' with { type: 'json' };
import lastDeckFixture from '../../fixtures/matches/02-last-deck-ceki.json' with { type: 'json' };
import explosionFixture from '../../fixtures/matches/03-explosion.json' with { type: 'json' };
import deckEmptyFixture from '../../fixtures/matches/04-deck-empty.json' with { type: 'json' };
import lockingFixture from '../../fixtures/matches/05-locking.json' with { type: 'json' };
import { DEFAULT_RULES, type PlayerCount } from '../shared/constants.js';
import type { FixtureAction } from './test-helpers.js';
import { buildDeck } from './cards.js';
import { applyEvent, completeDeck, parseCards, play, playFixtureAction, startTestGame } from './test-helpers.js';
import { applyGameEvent, createPlayerEvent } from './match.js';

function fixturePlayerCount(count: number): PlayerCount {
  if (count !== 3 && count !== 4) throw new Error(`Invalid fixture player count: ${count}`);
  return count;
}

function largeDiscardState(playerCount: PlayerCount): ReturnType<typeof startTestGame> {
  const handLimit = DEFAULT_RULES.handLimit[playerCount];
  const targetCards = parseCards(['5s', '6s', '2h']);
  const discardStack = parseCards(['4s', '7s', '8s', '9s']);
  const reserved = new Set([...targetCards, ...discardStack]);
  const fillers = buildDeck().filter((card) => !reserved.has(card));
  let fillerIndex = 0;
  const hands = Array.from({ length: playerCount }, (_, seat) => {
    const count = handLimit - (seat === 0 ? targetCards.length : 0);
    const cards = fillers.slice(fillerIndex, fillerIndex + count);
    fillerIndex += count;
    return seat === 0 ? [...targetCards, ...cards] : cards;
  });
  const deck = completeDeck([...hands.flat(), ...discardStack]);
  const started = startTestGame(playerCount, deck);
  const match = started.currentMatch!;
  const cardsOnDiscard = match.deck.slice(0, discardStack.length);

  return {
    ...started,
    currentMatch: {
      ...match,
      deck: match.deck.slice(discardStack.length),
      discard: cardsOnDiscard,
      turn: { number: playerCount + 1, seat: 0, phase: 'draw', take: null },
    },
  };
}

describe('M2 match transitions', () => {
  it.each([3, 4] as const)('allows a Deck draw at the Hand limit for %i players', (playerCount) => {
    const handLimit = DEFAULT_RULES.handLimit[playerCount];
    let state = startTestGame(playerCount, completeDeck([]));
    const drawn = state.currentMatch!.deck[0]!;

    state = play(state, 0, { type: 'draw_deck' });
    expect(state.currentMatch?.hands[0]).toHaveLength(handLimit + 1);
    state = play(state, 0, { type: 'discard', card: drawn });

    expect(state.currentMatch?.hands[0]).toHaveLength(handLimit);
    expect(state.currentMatch?.endReason).not.toBe('explosion');
  });

  it.each([3, 4] as const)('allows a large Discard pickup after laying down Seri for %i players', (playerCount) => {
    const initial = largeDiscardState(playerCount);
    const handLimit = DEFAULT_RULES.handLimit[playerCount];
    let state = play(initial, 0, { type: 'draw_discard', target: parseCards(['4s'])[0]! });
    expect(state.currentMatch?.hands[0]).toHaveLength(handLimit + 4);
    state = play(state, 0, { type: 'table_set', groups: [parseCards(['4s', '5s', '6s'])] });
    state = play(state, 0, { type: 'discard', card: parseCards(['2h'])[0]! });

    expect(state.currentMatch?.hands[0]).toHaveLength(handLimit);
    expect(state.currentMatch?.endReason).not.toBe('explosion');
  });

  it.each([3, 4] as const)('ends in Explosion after a locked five-card Discard pickup for %i players', (playerCount) => {
    const handLimit = DEFAULT_RULES.handLimit[playerCount];
    const [initialHandCount, afterDrawCount, afterTableSetCount, afterDiscardCount] = playerCount === 4
      ? [7, 12, 9, 8] as const
      : [9, 14, 11, 10] as const;
    const seat = 5 % playerCount;
    const discard = parseCards(['4s', '7s', '8s', '9s', '10s']);
    const hand = parseCards(['5s', '6s', '2h', '4h', '6h', '8h', '10h', 'Kd', 'Ac'].slice(0, handLimit));
    const reserved = new Set([...discard, ...hand]);
    const remaining = buildDeck().filter((card) => !reserved.has(card));
    const initial = startTestGame(playerCount, completeDeck([]));
    const match = initial.currentMatch!;
    const hands: typeof match.hands = {};
    const table = { ...match.table };
    let nextCard = 0;

    for (let handSeat = 0; handSeat < playerCount; handSeat += 1) {
      table[handSeat] = [];
      if (handSeat === seat) {
        hands[handSeat] = hand;
      } else {
        hands[handSeat] = remaining.slice(nextCard, nextCard + handLimit);
        nextCard += handLimit;
      }
    }

    let state: ReturnType<typeof startTestGame> = {
      ...initial,
      currentMatch: {
        ...match,
        deck: remaining.slice(nextCard),
        discard,
        hands,
        table,
        pending: null,
        turn: { number: 6, seat, phase: 'draw' as const, take: null },
      },
    };

    expect(state.currentMatch?.hands[seat]).toHaveLength(initialHandCount);
    state = play(state, seat, { type: 'draw_discard', target: parseCards(['4s'])[0]! });
    expect(state.currentMatch?.hands[seat]).toHaveLength(afterDrawCount);
    state = play(state, seat, { type: 'table_set', groups: [parseCards(['4s', '5s', '6s'])] });
    expect(state.currentMatch?.hands[seat]).toHaveLength(afterTableSetCount);
    state = play(state, seat, { type: 'discard', card: parseCards(['2h'])[0]! });

    expect(state.currentMatch?.hands[seat]).toHaveLength(afterDiscardCount);
    expect(state.currentMatch).toMatchObject({ status: 'ended', endReason: 'explosion', endSeat: seat });
    expect(state.matches[0]?.scores.map(({ total }) => total)).toEqual(
      Array.from({ length: playerCount }, (_, scoreSeat) => scoreSeat === seat ? DEFAULT_RULES.explosionPenalty : 0),
    );
  });


  it('deals a canonical deck in blocks and preserves the one-card-per-place invariant', () => {
    const deck = completeDeck(ceKiTrapFixture.deckPrefix);
    const state = startTestGame(3, deck);
    const match = state.currentMatch;

    expect(match?.hands[0]).toEqual(deck.slice(0, 9));
    expect(match?.hands[1]).toEqual(deck.slice(9, 18));
    expect(match?.hands[2]).toEqual(deck.slice(18, 27));
    expect(match?.deck).toHaveLength(25);
    expect(new Set([
      ...match!.deck,
      ...match!.discard,
      ...Object.values(match!.hands).flat(),
      ...Object.values(match!.table).flat(2),
    ]).size).toBe(52);
  });

  it('runs Fixture C1: Ceki win records a Trap and scores both from state', () => {
    const deck = completeDeck(ceKiTrapFixture.deckPrefix);
    let state = startTestGame(3, deck);
    const actions = ceKiTrapFixture.actions as FixtureAction[];
    for (const action of actions) state = playFixtureAction(state, action);

    const match = state.currentMatch;
    expect(match).toMatchObject({
      status: 'ended',
      endReason: ceKiTrapFixture.expected.endReason,
      endSeat: ceKiTrapFixture.expected.endSeat,
      finisher: ceKiTrapFixture.expected.finisher,
      traps: ceKiTrapFixture.expected.traps,
    });
    expect(state.matches[0]?.scores.find(({ seat }) => seat === 0)).toMatchObject(ceKiTrapFixture.expected.scores[0]);
    expect(state.matches[0]?.scores.find(({ seat }) => seat === 1)).toMatchObject(ceKiTrapFixture.expected.scores[1]);
  });

  it('runs Fixture C2: the last Deck card can complete a Ceki hand', () => {
    const deck = completeDeck(lastDeckFixture.deckPrefix, lastDeckFixture.lastDeckCard);
    let state = startTestGame(fixturePlayerCount(lastDeckFixture.playerCount), deck);
    const lastTurn = lastDeckFixture.actions.drawDeckAndDiscardDrawnThroughTurn + 1;

    for (let turn = 1; turn <= lastTurn; turn += 1) {
      const seat = (turn - 1) % 4;
      const drawn = state.currentMatch!.deck[0]!;
      state = play(state, seat, { type: 'draw_deck' });
      if (turn === lastDeckFixture.actions.setup.turn) {
        state = play(state, seat, {
          type: 'table_set',
          groups: lastDeckFixture.actions.setup.groups.map(parseCards),
        });
      }
      if (turn === lastTurn) {
        expect(drawn).toBe(lastDeckFixture.lastDeckCard);
        state = play(state, seat, {
          type: 'table_set',
          groups: lastDeckFixture.actions.lastTurn.groups.map(parseCards),
        });
        state = play(state, seat, { type: 'discard', card: parseCards([lastDeckFixture.actions.lastTurn.discard])[0]! });
      } else {
        state = play(state, seat, { type: 'discard', card: drawn });
      }
    }

    expect(state.currentMatch).toMatchObject(lastDeckFixture.expected);
  });

  it('runs Fixture C3: a large Discard pickup explodes before scoring other combos', () => {
    const deck = completeDeck(explosionFixture.deckPrefix);
    let state = startTestGame(fixturePlayerCount(explosionFixture.playerCount), deck);

    for (let turn = 1; turn < explosionFixture.actions.pickupTargetOnTurn; turn += 1) {
      const seat = (turn - 1) % 4;
      const drawn = state.currentMatch!.deck[0]!;
      state = play(state, seat, { type: 'draw_deck' });
      if (turn === explosionFixture.actions.tableSetOnTurn.turn) {
        state = play(state, seat, {
          type: 'table_set',
          groups: explosionFixture.actions.tableSetOnTurn.groups.map(parseCards),
        });
      }
      const discarded = turn === explosionFixture.actions.discardTargetOnTurn
        ? parseCards([explosionFixture.target])[0]!
        : drawn;
      state = play(state, seat, { type: 'discard', card: discarded });
    }

    expect(state.currentMatch?.turn).toMatchObject({ number: explosionFixture.actions.pickupTargetOnTurn, seat: 0, phase: 'draw' });
    state = play(state, 0, { type: 'draw_discard', target: parseCards([explosionFixture.target])[0]! });
    expect(state.currentMatch?.hands[0]).toHaveLength(23);
    state = play(state, 0, {
      type: 'table_set',
      groups: explosionFixture.actions.afterPickup.tableSet.map(parseCards),
    });
    state = play(state, 0, { type: 'discard', card: parseCards([explosionFixture.actions.afterPickup.discard])[0]! });

    expect(state.currentMatch).toMatchObject({ status: 'ended', endReason: 'explosion', endSeat: 0 });
    expect(state.matches[0]?.scores[0]?.total).toBe(explosionFixture.expected.explosionScore);
    expect(state.matches[0]?.scores.slice(1).map(({ total }) => total)).toEqual([0, 0, 0]);
    expect(state.matches[0]?.scores[1]?.combo).toBe(0);
  });

  it('runs Fixture C4: an empty Deck ends immediately when the next player has no Jago target', () => {
    const deck = completeDeck(deckEmptyFixture.deckPrefix);
    let state = startTestGame(fixturePlayerCount(deckEmptyFixture.playerCount), deck);

    for (let turn = 1; turn <= deckEmptyFixture.drawCount; turn += 1) {
      const seat = (turn - 1) % 3;
      const drawn = state.currentMatch!.deck[0]!;
      state = play(state, seat, { type: 'draw_deck' });
      state = play(state, seat, { type: 'discard', card: drawn });
    }

    expect(state.currentMatch).toMatchObject(deckEmptyFixture.expected);
  });

  it('runs Fixture C5: Discard lock accepts the Jago group and rejects another group', () => {
    const setup = lockingFixture.setupActions as FixtureAction[];
    const deck = completeDeck(lockingFixture.deckPrefix);
    let state = startTestGame(3, deck);
    for (const action of setup) state = playFixtureAction(state, action);

    const invalidState = play(state, 0, {
      type: 'table_set',
      groups: lockingFixture.invalidGroups.map(parseCards),
    });
    const beforeInvalidDiscard = JSON.stringify(invalidState);
    const invalidDiscard = createPlayerEvent(invalidState, 0, {
      type: 'discard',
      card: parseCards([lockingFixture.discardCard])[0]!,
    }, '2026-11-30T00:00:00.000Z');
    expect(invalidDiscard).toEqual({ ok: false, error: lockingFixture.expectedError });
    expect(JSON.stringify(invalidState)).toBe(beforeInvalidDiscard);

    state = play(state, 0, { type: 'table_set', groups: lockingFixture.validGroups.map(parseCards) });
    state = play(state, 0, { type: 'discard', card: parseCards([lockingFixture.discardCard])[0]! });
    expect(state.currentMatch?.turn).toMatchObject({ number: 5, seat: 1, phase: 'draw' });
  });

  it('returns pending cards to Hand when table_set is empty', () => {
    const deck = completeDeck(lockingFixture.deckPrefix);
    let state = startTestGame(3, deck);
    for (const action of lockingFixture.setupActions as FixtureAction[]) state = playFixtureAction(state, action);

    const before = [...state.currentMatch!.hands[0]!];
    state = play(state, 0, { type: 'table_set', groups: lockingFixture.validGroups.map(parseCards) });
    state = play(state, 0, { type: 'table_set', groups: [] });
    expect(state.currentMatch?.pending).toBeNull();
    expect(new Set(state.currentMatch?.hands[0])).toEqual(new Set(before));
    expect(state.currentMatch?.hands[0]).toHaveLength(before.length);
  });

  it('rejects a Reel without active Seri even if a Seri is only in Hand', () => {
    const prefix = ['2s', '3s', '4s', '7s', '7h', '7d', '8c', '9c', '10c'];
    let state = startTestGame(3, completeDeck(prefix));
    state = play(state, 0, { type: 'draw_deck' });

    expect(createPlayerEvent(state, 0, {
      type: 'table_set',
      groups: [parseCards(['7s', '7h', '7d'])],
    }, '2026-11-30T00:00:00.000Z')).toEqual({ ok: false, error: 'reel_needs_seri' });
    expect(createPlayerEvent(state, 0, {
      type: 'table_set',
      groups: [parseCards(['2s', '4s', '7s'])],
    }, '2026-11-30T00:00:00.000Z')).toEqual({ ok: false, error: 'invalid_combo' });
  });

  it('allows four Ace to activate a Reel in the same working Table', () => {
    const prefix = ['As', 'Ah', 'Ad', 'Ac', '7s', '7h', '7d', '2c', '3c'];
    let state = startTestGame(3, completeDeck(prefix));
    state = play(state, 0, { type: 'draw_deck' });
    state = play(state, 0, {
      type: 'table_set',
      groups: [parseCards(['As', 'Ah', 'Ad', 'Ac']), parseCards(['7s', '7h', '7d'])],
    });
    expect(state.currentMatch?.pending?.groups).toHaveLength(2);
  });

  it('keeps final Table cards unavailable to later turns', () => {
    const deck = completeDeck(lockingFixture.deckPrefix);
    let state = startTestGame(3, deck);
    for (const action of lockingFixture.setupActions as FixtureAction[]) state = playFixtureAction(state, action);
    state = play(state, 0, { type: 'table_set', groups: lockingFixture.validGroups.map(parseCards) });
    state = play(state, 0, { type: 'discard', card: parseCards([lockingFixture.discardCard])[0]! });

    for (const seat of [1, 2]) {
      const drawn = state.currentMatch!.deck[0]!;
      state = play(state, seat, { type: 'draw_deck' });
      state = play(state, seat, { type: 'discard', card: drawn });
    }
    state = play(state, 0, { type: 'draw_deck' });
    expect(createPlayerEvent(state, 0, {
      type: 'table_set',
      groups: [lockingFixture.validGroups[0]!.map((card) => parseCards([card])[0]!)],
    }, '2026-11-30T00:00:00.000Z')).toEqual({ ok: false, error: 'card_not_available' });
  });

  it('uses the three-player Hand limit for Explosion after Discard', () => {
    const prefix = [
      '4s', '5s', '6s', '2h', '4h', '6h', '8h', '10h', 'Kd',
      'As', 'Ah', 'Ad', 'Ac', '2s', '4d', '6d', '8d', '10d',
      '3s', '7s', '9s', 'Js', 'Qs', 'Ks', '2c', '4c', '6c',
    ];
    const deck = completeDeck(prefix);
    let state = startTestGame(3, deck);

    for (let turn = 1; turn <= 9; turn += 1) {
      const seat = (turn - 1) % 3;
      const drawn = state.currentMatch!.deck[0]!;
      state = play(state, seat, { type: 'draw_deck' });
      state = play(state, seat, { type: 'discard', card: turn === 1 ? parseCards(['4s'])[0]! : drawn });
    }

    state = play(state, 0, { type: 'draw_discard', target: parseCards(['4s'])[0]! });
    state = play(state, 0, { type: 'table_set', groups: [parseCards(['4s', '5s', '6s'])] });
    state = play(state, 0, { type: 'discard', card: parseCards(['2h'])[0]! });

    expect(state.currentMatch).toMatchObject({ status: 'ended', endReason: 'explosion', endSeat: 0 });
    expect(state.matches[0]?.scores.map(({ total }) => total)).toEqual([-25, 0, 0]);
  });

  it('checks Explosion before a fully partitionable Hand could win Ceki', () => {
    const deck = completeDeck([]);
    const state = startTestGame(4, deck);
    const explodingHand = parseCards(['2s', '3s', '4s', '5s', '6h', '7h', '8h', '9h', 'Kd']);
    const rest = deck.filter((card) => !new Set(explodingHand).has(card));
    const hands = {
      0: explodingHand,
      1: rest.slice(0, 7),
      2: rest.slice(7, 14),
      3: rest.slice(14, 21),
    };
    const arranged = {
      ...state,
      currentMatch: {
        ...state.currentMatch!,
        deck: rest.slice(21),
        discard: [],
        hands,
        table: { 0: [], 1: [], 2: [], 3: [] },
        pending: null,
        turn: { number: 1, seat: 0, phase: 'arrange' as const, take: null },
      },
    };
    const ended = applyEvent(arranged, {
      type: 'discarded', seat: 0, card: parseCards(['Kd'])[0]!, at: '2026-11-30T00:00:00.000Z',
    });

    expect(ended.currentMatch).toMatchObject({ status: 'ended', endReason: 'explosion', endSeat: 0 });
    expect(ended.matches[0]?.scores.map(({ total }) => total)).toEqual([-25, 0, 0, 0]);
  });

  it('applies host events for skipping, release, claim, and cancellation', () => {
    const original = startTestGame(3, completeDeck([]));
    const originalHand = [...original.currentMatch!.hands[0]!];
    let state = applyEvent(original, { type: 'turn_skipped', seat: 0, at: '2026-11-30T00:00:00.000Z' });
    expect(state.currentMatch?.turn).toMatchObject({ number: 2, seat: 1, phase: 'draw' });
    expect(state.currentMatch?.hands[0]).toEqual(originalHand);
    expect(state.currentMatch?.deck).toEqual(original.currentMatch?.deck);

    state = applyEvent(state, { type: 'seat_released', seat: 1, at: '2026-11-30T00:00:00.000Z' });
    expect(state.seats[1]?.released).toBe(true);
    state = applyEvent(state, {
      type: 'seat_claimed',
      seat: 1,
      sessionId: 'replacement-session',
      playerId: 'replacement-player',
      at: '2026-11-30T00:00:00.000Z',
    });
    expect(state.seats[1]).toMatchObject({ released: false, sessionId: 'replacement-session' });

    state = applyEvent(state, { type: 'seat_released', seat: 2, at: '2026-11-30T00:00:00.000Z' });
    const duplicateClaim = applyGameEvent(state, {
      type: 'seat_claimed', seat: 2, sessionId: 'session-0', playerId: 'player-0', at: '2026-11-30T00:00:00.000Z',
    });
    expect(duplicateClaim).toEqual({ ok: false, error: 'already_seated' });
    state = applyEvent(state, { type: 'game_cancelled', at: '2026-11-30T00:00:00.000Z' });
    expect(state.status).toBe('cancelled');
    expect(createPlayerEvent(state, 1, { type: 'draw_deck' }, '2026-11-30T00:00:00.000Z'))
      .toEqual({ ok: false, error: 'game_not_active' });
  });

  it('rejects wrong-seat and wrong-phase actions without changing state', () => {
    const deck = completeDeck(ceKiTrapFixture.deckPrefix);
    const state = startTestGame(3, deck);
    const wrongSeat = createPlayerEvent(state, 1, { type: 'draw_deck' }, '2026-11-30T00:00:00.000Z');
    expect(wrongSeat).toEqual({ ok: false, error: 'not_your_turn' });

    const drawn = play(state, 0, { type: 'draw_deck' });
    const wrongPhase = createPlayerEvent(drawn, 0, { type: 'draw_deck' }, '2026-11-30T00:00:00.000Z');
    expect(wrongPhase).toEqual({ ok: false, error: 'wrong_phase' });
    expect(drawn.currentMatch?.deck).toHaveLength(24);
  });
});
