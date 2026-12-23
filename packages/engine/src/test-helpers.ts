import { DEFAULT_RULES, type PlayerCount } from './constants.js';
import type { GamePlayer, GameState } from './types.js';
import { applyGameEvent, createPlayerEvent, type PlayerAction } from './match.js';
import { createInitialGameState } from './game.js';
import { buildDeck, parseCard, type CardId } from './cards.js';
import { findJagoPairs } from './jago.js';

export const TEST_TIME = '2026-11-30T00:00:00.000Z';

export function parseCards(texts: readonly string[]): CardId[] {
  return texts.map((text) => {
    const result = parseCard(text);
    if (!result.ok) throw new Error(`Invalid test card: ${text}`);
    return result.card;
  });
}

export function completeDeck(prefix: readonly string[], lastCard?: string): CardId[] {
  const cards = parseCards(prefix);
  const last = lastCard === undefined ? undefined : parseCards([lastCard])[0];
  const used = new Set(cards);
  if (used.size !== cards.length || (last !== undefined && used.has(last))) {
    throw new Error('Test deck prefix contains duplicate cards.');
  }
  const rest = buildDeck().filter((card) => !used.has(card) && card !== last);
  return last === undefined ? [...cards, ...rest] : [...cards, ...rest, last];
}

export function testPlayers(count: PlayerCount): GamePlayer[] {
  return Array.from({ length: count }, (_, seat) => ({
    seat,
    playerId: `player-${seat}`,
    name: `Pemain ${seat}`,
  }));
}

export function startTestGame(count: PlayerCount, deck: readonly CardId[]): GameState {
  const initial = createPlayerState(testPlayers(count));
  const started = applyGameEvent(initial, {
    type: 'match_started',
    matchIndex: 1,
    starterSeat: 0,
    deck: [...deck],
    at: TEST_TIME,
  });
  if (!started.ok) throw new Error(`Could not start test match: ${started.error}`);
  return started.value;
}

function createPlayerState(players: readonly GamePlayer[]): GameState {
  const result = createInitialGameState(players, DEFAULT_RULES);
  if (!result.ok) throw new Error(`Could not create test game: ${result.error}`);
  return result.value;
}

type TestPlayerAction = Exclude<PlayerAction, { type: 'draw_discard' }> |
  { type: 'draw_discard'; target: CardId; jago?: readonly [CardId, CardId] };

export function play(state: GameState, seat: number, action: TestPlayerAction): GameState {
  let resolvedAction: PlayerAction = action as PlayerAction;
  if (action.type === 'draw_discard' && action.jago === undefined) {
    const hand = state.currentMatch?.hands[seat] ?? [];
    const pair = findJagoPairs(hand, action.target)[0]?.pair;
    if (pair === undefined) throw new Error('Fixture target has no Jago pair in Hand.');
    resolvedAction = { ...action, jago: pair };
  }

  const event = createPlayerEvent(state, seat, resolvedAction, TEST_TIME);
  if (!event.ok) throw new Error(`Invalid test action ${action.type}: ${event.error}`);
  const next = applyGameEvent(state, event.value);
  if (!next.ok) throw new Error(`Could not apply test action ${action.type}: ${next.error}`);
  return next.value;
}

export function applyEvent(state: GameState, event: Parameters<typeof applyGameEvent>[1]): GameState {
  const result = applyGameEvent(state, event);
  if (!result.ok) throw new Error(`Could not apply test event ${event.type}: ${result.error}`);
  return result.value;
}

export type FixtureAction =
  | { type: 'draw_deck'; seat: number }
  | { type: 'draw_discard'; seat: number; target: string }
  | { type: 'table_set'; seat: number; groups: string[][] }
  | { type: 'discard'; seat: number; card: string };

export function playFixtureAction(state: GameState, action: FixtureAction): GameState {
  switch (action.type) {
    case 'draw_deck':
      return play(state, action.seat, { type: 'draw_deck' });
    case 'draw_discard':
      return play(state, action.seat, { type: 'draw_discard', target: parseCards([action.target])[0]! });
    case 'table_set':
      return play(state, action.seat, { type: 'table_set', groups: action.groups.map(parseCards) });
    case 'discard':
      return play(state, action.seat, { type: 'discard', card: parseCards([action.card])[0]! });
  }
}
