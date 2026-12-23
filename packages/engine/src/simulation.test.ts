import { describe, expect, it } from 'vitest';
import { DEFAULT_RULES, type PlayerCount, type Rules } from './constants.js';
import type { GameEvent, GamePlayer, GameState } from './types.js';
import { buildDeck, getCardDetails, type CardId } from './cards.js';
import { classifyCombo, isSeriActive } from './combos.js';
import { groupHand } from './grouping.js';
import { findJagoPairs } from './jago.js';
import { applyGameEvent, canDiscardTarget, createPlayerEvent, type PlayerAction } from './match.js';
import { reduceGame } from './reducer.js';
import { createInitialGameState, nextStarterSeat } from './game.js';
import { buildView } from './views.js';
import { parseCards, testPlayers, TEST_TIME } from './test-helpers.js';

const SIMULATION_RULES: Readonly<Rules> = { ...DEFAULT_RULES, targetScore: 10 };

class SeededRandom {
  private value: number;

  constructor(seed: number) {
    this.value = seed >>> 0;
  }

  next(): number {
    this.value = (Math.imul(this.value, 1_664_525) + 1_013_904_223) >>> 0;
    return this.value;
  }
}

function simulationDeck(seed: number, playerCount: PlayerCount): CardId[] {
  const random = new SeededRandom(seed);
  const suits = ['s', 'h', 'd', 'c'] as const;
  const openingHands: CardId[] = [];

  for (let seat = 0; seat < playerCount; seat += 1) {
    const suit = suits[(seed + seat) % suits.length]!;
    const ranks = playerCount === 3
      ? ['8', '9', '10', 'J', 'Q', 'K', '2', '3', '4']
      : ['8', '9', '10', 'J', 'Q', 'K', '2'];
    openingHands.push(...parseCards(ranks.map((rank) => `${rank}${suit}`)));
  }

  const used = new Set(openingHands);
  const deck = buildDeck().filter((card) => !used.has(card));
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const other = random.next() % (index + 1);
    [deck[index], deck[other]] = [deck[other]!, deck[index]!];
  }
  return [...openingHands, ...deck];
}

function applyAction(
  state: GameState,
  seat: number,
  action: PlayerAction,
  events: GameEvent[],
  rules: Readonly<Rules>,
): GameState {
  const created = createPlayerEvent(state, seat, action, TEST_TIME);
  if (!created.ok) throw new Error(`Simulator chose illegal ${action.type}: ${created.error}`);
  events.push(created.value);
  const applied = applyGameEvent(state, created.value, rules);
  if (!applied.ok) throw new Error(`Simulator event failed ${action.type}: ${applied.error}`);
  if (applied.value.currentMatch !== null) expectCardInvariant(applied.value.currentMatch);
  return applied.value;
}

function drawDiscardTarget(
  state: GameState,
  seat: number,
): { target: CardId; jago: readonly [CardId, CardId] } | null {
  const match = state.currentMatch!;
  const hand = match.hands[seat] ?? [];
  const legal = match.discard.flatMap((target) => findJagoPairs(hand, target).flatMap(({ pair }) => {
    const result = canDiscardTarget(state, seat, target, pair);
    return result.ok ? [{ target, jago: pair, cardCount: result.value.length }] : [];
  }));
  return legal.sort((left, right) => left.cardCount - right.cardCount)[0] ?? null;
}

function chooseDiscardCard(
  state: GameState,
  seat: number,
  random: SeededRandom,
  rules: Readonly<Rules>,
  excluded: readonly CardId[] = [],
): CardId {
  const match = state.currentMatch!;
  const pendingCards = new Set(match.pending?.seat === seat ? match.pending.groups.flat() : []);
  const excludedCards = new Set(excluded);
  const hand = match.hands[seat] ?? [];
  const candidates = hand.filter((card) => !pendingCards.has(card) && !excludedCards.has(card));
  if (candidates.length === 0) throw new Error('Simulator could not find an available discard.');
  const seriActive = isSeriActive(match.table[seat] ?? []);
  const scoredCandidates = candidates.map((card) => ({
    card,
    points: groupHand(
      hand.filter((candidate) => candidate !== card && !pendingCards.has(candidate) && !excludedCards.has(candidate)).slice(0, 9),
      seriActive,
      rules,
    ).comboPoints,
  }));
  const bestPoints = Math.max(...scoredCandidates.map(({ points }) => points));
  const bestCandidates = scoredCandidates.filter(({ points }) => points === bestPoints);
  const card = bestCandidates[random.next() % bestCandidates.length]?.card;
  if (card === undefined) throw new Error('Simulator could not find an available discard.');
  return card;
}

function advanceMatch(
  initialState: GameState,
  playerCount: PlayerCount,
  matchIndex: number,
  seed: number,
  rules: Readonly<Rules>,
): { state: GameState; events: GameEvent[]; sample: GameState } {
  const random = new SeededRandom(seed ^ 0x9e37_79b9);
  const deck = simulationDeck(seed, playerCount);
  const starterSeat = initialState.currentMatch === null ? 0 : nextStarterSeat(initialState);
  const start: GameEvent = { type: 'match_started', matchIndex, starterSeat, deck, at: TEST_TIME };
  const events: GameEvent[] = [start];
  const initialMatch = applyGameEvent(initialState, start, rules);
  if (!initialMatch.ok) throw new Error(`Simulator could not start: ${initialMatch.error}`);
  let state = initialMatch.value;
  expectCardInvariant(state.currentMatch!);
  let sample = state;
  let sampled = false;
  let steps = 0;

  while (state.currentMatch?.status === 'running') {
    steps += 1;
    if (steps > 300) throw new Error(`Seed ${seed} did not finish a match.`);

    const match = state.currentMatch;
    const seat = match.turn.seat;
    if (match.turn.phase === 'draw') {
      if (match.deck.length > 0) {
        state = applyAction(state, seat, { type: 'draw_deck' }, events, rules);
      } else {
        const draw = drawDiscardTarget(state, seat);
        if (draw === null) throw new Error('A deck-empty turn had no legal target and was not ended.');
        state = applyAction(state, seat, { type: 'draw_discard', ...draw }, events, rules);
      }
      if (match.turn.number >= 4 && !sampled) {
        sample = state;
        sampled = true;
      }
      continue;
    }

    const draw = match.turn.draw;
    let discard: CardId;
    if (draw !== null) {
      const hand = match.hands[seat] ?? [];
      const aces = hand.filter((card) => card !== draw.target && getCardDetails(card)?.rank === 'A');
      const fourAceGroup = draw.target.startsWith('A') && aces.length === 3 ? [...aces, draw.target] : null;
      const lockedGroup = fourAceGroup ?? [...draw.jago, draw.target];
      const combo = classifyCombo(lockedGroup);
      if (combo === null || (combo.kind === 'reel' && combo.fourAce !== true && !isSeriActive(match.table[seat] ?? []))) {
        throw new Error(`No lock group for seed ${seed}: ${JSON.stringify({ target: draw.target, jago: draw.jago, table: match.table[seat] })}`);
      }
      discard = chooseDiscardCard(state, seat, random, rules, lockedGroup);
      const remaining = (match.hands[seat] ?? [])
        .filter((card) => card !== discard && !lockedGroup.includes(card))
        .slice(0, 9);
      const seriActive = isSeriActive([...(match.table[seat] ?? []), lockedGroup]);
      const additionalGroups = groupHand(remaining, seriActive, rules).groups.map(({ cards }) => cards);
      state = applyAction(state, seat, {
        type: 'table_set',
        groups: [lockedGroup, ...additionalGroups],
      }, events, rules);
    } else {
      discard = chooseDiscardCard(state, seat, random, rules);
      const remaining = (match.hands[seat] ?? []).filter((card) => card !== discard).slice(0, 9);
      const groups = groupHand(remaining, isSeriActive(match.table[seat] ?? []), rules)
        .groups.map(({ cards }) => cards);
      state = applyAction(state, seat, { type: 'table_set', groups }, events, rules);
    }

    state = applyAction(state, seat, { type: 'discard', card: discard }, events, rules);
    if ((state.currentMatch?.turn.number ?? 0) >= 4 && !sampled) {
      sample = state;
      sampled = true;
    }
  }

  if (!sampled) sample = state;
  expect(state.currentMatch?.status).toBe('ended');
  expect(state.currentMatch?.endReason).not.toBeNull();
  expect(playerCount).toBe(initialState.seats.length);
  return { state, events, sample };
}

function createGame(players: readonly GamePlayer[], rules: Readonly<Rules>): GameState {
  const result = createInitialGameState(players, rules);
  if (!result.ok) throw new Error(`Simulator could not create game: ${result.error}`);
  return result.value;
}


function advanceGame(
  players: GamePlayer[],
  playerCount: PlayerCount,
  seed: number,
  rules: Readonly<Rules>,
): { state: GameState; events: GameEvent[]; sample: GameState; matchCount: number } {
  let state = createGame(players, rules);
  const events: GameEvent[] = [];
  let sample: GameState | null = null;
  let matchIndex = 1;

  while (state.status === 'active') {
    if (matchIndex > 100) {
      throw new Error(`Seed ${seed} did not finish a game after ${matchIndex - 1} matches: ${JSON.stringify(state.totals)}`);
    }
    const match = advanceMatch(state, playerCount, matchIndex, seed + matchIndex - 1, rules);
    state = match.state;
    events.push(...match.events);
    sample ??= match.sample;
    matchIndex += 1;
  }

  if (sample === null) throw new Error(`Seed ${seed} produced no sample state.`);
  return { state, events, sample, matchCount: matchIndex - 1 };
}

describe('deterministic game simulation', () => {
  it('finishes 200 seeded 3/4-player games with consistent cards, scores, and private views', () => {
    const samples: GameState[] = [];

    for (const playerCount of [3, 4] as const) {
      for (let gameIndex = 0; gameIndex < 100; gameIndex += 1) {
        const players = testPlayers(playerCount);
        const seed = (playerCount * 100_000) + gameIndex + 1;
        const simulated = advanceGame(players, playerCount, seed, SIMULATION_RULES);
        const replayed = reduceGame({ players, events: simulated.events }, SIMULATION_RULES);
        if (!replayed.ok) throw new Error(`Replay failed for seed ${seed}: ${replayed.error}`);

        expect(replayed.value).toEqual(simulated.state);
        expect(simulated.state.status).toBe('finished');
        expect(simulated.state.currentMatch?.status).toBe('ended');
        expect(simulated.state.matches).toHaveLength(simulated.matchCount);
        expectCardInvariant(simulated.state.currentMatch!);
        samples.push(simulated.sample);
      }
    }

    expect(samples).toHaveLength(200);
    for (const state of samples) assertViewDoesNotLeak(state);
  }, 180_000);
});

function expectCardInvariant(match: NonNullable<GameState['currentMatch']>): void {
  const cards = [
    ...match.deck,
    ...match.discard,
    ...Object.values(match.hands).flat(),
    ...Object.values(match.table).flat(2),
    ...(match.pending?.groups.flat() ?? []),
  ];
  expect(cards).toHaveLength(52);
  expect(new Set(cards).size).toBe(52);
}

function assertViewDoesNotLeak(state: GameState): void {
  const match = state.currentMatch;
  if (match === null) throw new Error('Simulation sample has no match.');
  const publicCards = new Set([
    ...match.discard,
    ...Object.values(match.table).flat(2),
  ]);

  for (const { seat: viewerSeat } of state.seats) {
    const view = buildView({ state, viewerSeat });
    const serialized = JSON.stringify(view);

    expect(serialized).not.toContain('sessionId');
    expect(serialized).not.toContain('pendingTrap');
    expect(serialized).not.toContain('pairs');
    expect(view.match).not.toHaveProperty('deck');

    if (match.status === 'running') {
      for (const { seat } of state.seats) {
        if (seat === viewerSeat) continue;
        for (const card of match.hands[seat] ?? []) {
          if (!publicCards.has(card)) expect(serialized).not.toContain(card);
        }
      }
      if (match.pending !== null && match.pending.seat !== viewerSeat) {
        expect(view.players[match.pending.seat]).not.toHaveProperty('pending');
      }
      if (viewerSeat !== match.turn.seat) expect(view.match?.turn).not.toHaveProperty('draw');
    }
  }
}
