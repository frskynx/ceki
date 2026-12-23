import { DEFAULT_RULES, type PlayerCount, type Rules } from './constants.js';
import type {
  EngineError,
  EngineResult,
  GameEvent,
  GameState,
  MatchState,
  TurnDraw,
} from './types.js';
import { isCardId, type CardId } from './cards.js';
import { canPartitionHand } from './grouping.js';
import { findCekiCards } from './ceki.js';
import { isSeriActive, classifyCombo } from './combos.js';
import { validateDiscardTarget } from './jago.js';
import { finishMatch, recalculateCeki, startMatch } from './game.js';

export type PlayerAction =
  | { type: 'draw_deck' }
  | { type: 'draw_discard'; target: CardId; jago: readonly [CardId, CardId] }
  | { type: 'table_set'; groups: CardId[][] }
  | { type: 'discard'; card: CardId }
  | { type: 'lay_down'; group: CardId[] };

function currentMatch(state: GameState): MatchState | null {
  return state.currentMatch;
}

function playerCountFor(state: GameState): PlayerCount {
  return state.seats.length as PlayerCount;
}

function tableCards(match: MatchState): CardId[] {
  return Object.values(match.table).flat(2);
}

function groupSetError(match: MatchState, seat: number, groups: readonly (readonly CardId[])[]): EngineError | null {
  const available = new Set<CardId>([
    ...(match.hands[seat] ?? []),
    ...(match.pending?.seat === seat ? match.pending.groups.flat() : []),
  ]);
  const used = new Set<CardId>();

  for (const group of groups) {
    for (const card of group) {
      if (!isCardId(card)) return 'invalid_card';
      if (!available.has(card) || used.has(card)) return 'card_not_available';
      used.add(card);
    }
    if (classifyCombo(group) === null) return 'invalid_combo';
  }

  const workingTable = [...(match.table[seat] ?? []), ...groups];
  const seriActive = isSeriActive(workingTable);
  for (const group of groups) {
    const combo = classifyCombo(group);
    if (combo?.kind === 'reel' && combo.fourAce !== true && !seriActive) return 'reel_needs_seri';
  }
  return null;
}

function validateLayDown(state: GameState, seat: number, action: Extract<PlayerAction, { type: 'lay_down' }>): EngineError | null {
  const match = currentMatch(state);
  if (state.status !== 'active' || match === null || match.status !== 'running') return 'game_not_active';
  if (!state.seats.some((candidate) => candidate.seat === seat)) return 'invalid_event';
  if (match.turn.seat === seat && match.turn.phase === 'arrange') return 'wrong_phase';
  if (!Array.isArray(action.group) || action.group.length < 3) return 'invalid_combo';
  if (!action.group.every(isCardId)) return 'invalid_card';
  if (new Set(action.group).size !== action.group.length) return 'card_not_available';
  if (action.group.some((card) => !(match.hands[seat] ?? []).includes(card))) return 'card_not_available';

  const combo = classifyCombo(action.group);
  if (combo === null) return 'invalid_combo';
  if (combo.kind === 'reel' && combo.fourAce !== true && !isSeriActive(match.table[seat] ?? [])) {
    return 'reel_needs_seri';
  }
  return null;
}

function validatePlayerAction(state: GameState, seat: number, action: PlayerAction): EngineError | null {
  const match = currentMatch(state);
  if (state.status !== 'active' || match === null || match.status !== 'running') return 'game_not_active';
  if (action.type === 'lay_down') return validateLayDown(state, seat, action);
  if (seat !== match.turn.seat) return 'not_your_turn';

  if (action.type === 'draw_deck' || action.type === 'draw_discard') {
    if (match.turn.phase !== 'draw') return 'wrong_phase';
    if (action.type === 'draw_deck') return match.deck.length === 0 ? 'deck_empty' : null;
    if (!isCardId(action.target)) return 'invalid_card';
    if (!Array.isArray(action.jago) || action.jago.length !== 2) return 'jago_required';
    if (!action.jago.every(isCardId)) return 'invalid_card';
    const result = validateDiscardTarget({
      initialHand: match.hands[seat] ?? [],
      finalTable: match.table[seat] ?? [],
      discard: match.discard,
      target: action.target,
      turnNumber: match.turn.number,
      playerCount: state.seats.length,
      jago: action.jago,
    });
    return result.ok ? null : result.code;
  }

  if (match.turn.phase !== 'arrange') return 'wrong_phase';
  if (action.type === 'table_set') return groupSetError(match, seat, action.groups);

  if (!isCardId(action.card)) return 'invalid_card';
  const hand = match.hands[seat] ?? [];
  if (hand.length === 0) return 'no_card_to_discard';
  if (!hand.includes(action.card)) return 'card_not_in_hand';
  if (match.turn.draw !== null) {
    const draw = match.turn.draw;
    const locked = match.pending?.seat === seat && match.pending.groups.some((group) =>
      group.includes(draw.target) && draw.jago.every((card) => group.includes(card)));
    if (!locked) return 'lock_violated';
  }
  return null;
}

export function createPlayerEvent(
  state: GameState,
  seat: number,
  action: PlayerAction,
  at: string,
): EngineResult<GameEvent> {
  const error = validatePlayerAction(state, seat, action);
  if (error !== null) return { ok: false, error };
  const match = state.currentMatch!;

  switch (action.type) {
    case 'draw_deck':
      return { ok: true, value: { type: 'drew_from_deck', seat, at } };
    case 'draw_discard':
      return {
        ok: true,
        value: { type: 'drew_from_discard', seat, target: action.target, jago: [...action.jago], at },
      };
    case 'table_set':
      return { ok: true, value: { type: 'table_set', seat, groups: action.groups, at } };
    case 'discard':
      return { ok: true, value: { type: 'discarded', seat, card: action.card, at } };
    case 'lay_down':
      return {
        ok: true,
        value: {
          type: 'laid_down',
          seat,
          group: [...action.group],
          turn: { number: match.turn.number, seat: match.turn.seat, phase: match.turn.phase },
          at,
        },
      };
  }
}

function drawFromDeck(match: MatchState, seat: number): MatchState {
  const card = match.deck[0]!;
  const pendingTrap = match.pendingTrap?.cekiSeat === seat ? null : match.pendingTrap;
  return {
    ...match,
    deck: match.deck.slice(1),
    hands: { ...match.hands, [seat]: [...(match.hands[seat] ?? []), card] },
    turn: {
      ...match.turn,
      phase: 'arrange',
      draw: null,
      drewLastDeckCard: match.deck.length === 1,
    },
    pendingTrap,
  };
}

function drawFromDiscard(match: MatchState, seat: number, target: CardId, jago: readonly [CardId, CardId]): MatchState {
  const index = match.discard.indexOf(target);
  const takenCards = match.discard.slice(index);
  const hand = [...(match.hands[seat] ?? []), ...takenCards];
  const triggeredTrap = match.pendingTrap?.cekiSeat === seat && takenCards.includes(match.pendingTrap.card)
    ? { makerSeat: match.pendingTrap.makerSeat, card: match.pendingTrap.card }
    : null;
  const draw: TurnDraw = { kind: 'discard', target, jago: [...jago], above: takenCards.slice(1) };
  return {
    ...match,
    discard: match.discard.slice(0, index),
    hands: { ...match.hands, [seat]: hand },
    turn: { ...match.turn, phase: 'arrange', draw, drewLastDeckCard: false },
    traps: triggeredTrap === null ? match.traps : [...match.traps, triggeredTrap],
    pendingTrap: match.pendingTrap?.cekiSeat === seat ? null : match.pendingTrap,
  };
}

function setTable(match: MatchState, seat: number, groups: CardId[][]): MatchState {
  const previousPending = match.pending?.seat === seat ? match.pending.groups.flat() : [];
  const available = [...(match.hands[seat] ?? []), ...previousPending];
  const used = new Set(groups.flat());
  const nextHand = available.filter((card) => !used.has(card));
  return {
    ...match,
    hands: { ...match.hands, [seat]: nextHand },
    pending: groups.length === 0 ? null : { seat, groups: groups.map((group) => [...group]) },
  };
}

function getHandLimit(state: GameState, rules: Readonly<Rules>): number {
  return rules.handLimit[playerCountFor(state)];
}

function clearTurnDraw(match: MatchState): MatchState {
  return {
    ...match,
    turn: { ...match.turn, draw: null, drewLastDeckCard: false },
  };
}

function endDeckEmpty(state: GameState, match: MatchState, rules: Readonly<Rules>): GameState {
  const ended: MatchState = {
    ...clearTurnDraw(match),
    status: 'ended',
    endReason: 'deck_empty',
    endSeat: match.turn.seat,
    finisher: null,
    pendingTrap: null,
  };
  return finishMatch({ ...state, currentMatch: ended }, ended, rules);
}

function nextTurn(state: GameState, match: MatchState): GameState {
  const nextSeat = (match.turn.seat + 1) % state.seats.length;
  const nextMatch: MatchState = {
    ...match,
    turn: {
      number: match.turn.number + 1,
      seat: nextSeat,
      phase: 'draw',
      draw: null,
      drewLastDeckCard: false,
    },
  };
  return { ...state, currentMatch: nextMatch };
}

function discardCard(state: GameState, event: Extract<GameEvent, { type: 'discarded' }>, rules: Readonly<Rules>): GameState {
  const match = state.currentMatch!;
  const seat = event.seat;
  const drewLastDeckCard = match.turn.drewLastDeckCard;
  const pendingGroups = match.pending?.seat === seat ? match.pending.groups : [];
  const newTable = [...(match.table[seat] ?? []), ...pendingGroups];
  const hands = {
    ...match.hands,
    [seat]: (match.hands[seat] ?? []).filter((card) => card !== event.card),
  };
  const tables = { ...match.table, [seat]: newTable };
  const base = clearTurnDraw({
    ...match,
    discard: [...match.discard, event.card],
    hands,
    table: tables,
    pending: null,
    pendingTrap: null,
  });

  if (hands[seat]!.length > getHandLimit(state, rules)) {
    const ended: MatchState = {
      ...base,
      status: 'ended',
      endReason: 'explosion',
      endSeat: seat,
      finisher: null,
    };
    return finishMatch({ ...state, currentMatch: ended }, ended, rules);
  }

  const updated = recalculateCeki(base, state.seats);
  const seriActive = isSeriActive(newTable);
  if (canPartitionHand(hands[seat]!, seriActive)) {
    const ended: MatchState = {
      ...updated,
      status: 'ended',
      endReason: 'ceki',
      endSeat: seat,
      finisher: event.card,
    };
    return finishMatch({ ...state, currentMatch: ended }, ended, rules);
  }

  if (drewLastDeckCard) return endDeckEmpty(state, updated, rules);

  const nextSeat = (seat + 1) % state.seats.length;
  const allTable = tableCards(updated);
  const nextHand = updated.hands[nextSeat] ?? [];
  const nextCekiCards = findCekiCards(nextHand, updated.table[nextSeat] ?? [], allTable);
  const pendingTrap = nextCekiCards.includes(event.card)
    ? { makerSeat: seat, card: event.card, cekiSeat: nextSeat }
    : null;
  const withTrap: MatchState = { ...updated, pendingTrap };
  return nextTurn(state, withTrap);
}

function layDown(state: GameState, event: Extract<GameEvent, { type: 'laid_down' }>): EngineResult<GameState> {
  const match = state.currentMatch!;
  if (
    event.turn.number !== match.turn.number ||
    event.turn.seat !== match.turn.seat ||
    event.turn.phase !== match.turn.phase
  ) {
    return { ok: false, error: 'invalid_event' };
  }

  const hand = match.hands[event.seat] ?? [];
  const remainingHand = hand.filter((card) => !event.group.includes(card));
  const table = { ...match.table, [event.seat]: [...(match.table[event.seat] ?? []), [...event.group]] };
  const hands = { ...match.hands, [event.seat]: remainingHand };
  const updated = recalculateCeki({ ...match, hands, table }, state.seats);
  return { ok: true, value: { ...state, currentMatch: updated } };
}

type PlayerGameEvent = Extract<GameEvent, {
  type: 'drew_from_deck' | 'drew_from_discard' | 'table_set' | 'discarded' | 'laid_down';
}>;

function applyPlayerEvent(
  state: GameState,
  event: PlayerGameEvent,
  action: PlayerAction,
  rules: Readonly<Rules>,
): EngineResult<GameState> {
  const error = validatePlayerAction(state, event.seat, action);
  if (error !== null) return { ok: false, error };
  const match = state.currentMatch!;

  switch (event.type) {
    case 'drew_from_deck':
      return { ok: true, value: { ...state, currentMatch: drawFromDeck(match, event.seat) } };
    case 'drew_from_discard':
      return {
        ok: true,
        value: { ...state, currentMatch: drawFromDiscard(match, event.seat, event.target, event.jago) },
      };
    case 'table_set':
      return { ok: true, value: { ...state, currentMatch: setTable(match, event.seat, event.groups) } };
    case 'discarded':
      return { ok: true, value: discardCard(state, event, rules) };
    case 'laid_down':
      return layDown(state, event);
  }
}

export function applyGameEvent(
  state: GameState,
  event: GameEvent,
  rules: Readonly<Rules> = DEFAULT_RULES,
): EngineResult<GameState> {
  if (event.type === 'match_started') return startMatch(state, event, rules);

  switch (event.type) {
    case 'drew_from_deck':
      return applyPlayerEvent(state, event, { type: 'draw_deck' }, rules);
    case 'drew_from_discard':
      return applyPlayerEvent(state, event, { type: 'draw_discard', target: event.target, jago: event.jago }, rules);
    case 'table_set':
      return applyPlayerEvent(state, event, { type: 'table_set', groups: event.groups }, rules);
    case 'discarded':
      return applyPlayerEvent(state, event, { type: 'discard', card: event.card }, rules);
    case 'laid_down':
      return applyPlayerEvent(state, event, { type: 'lay_down', group: event.group }, rules);
  }
}

export function canDiscardTarget(
  state: GameState,
  seat: number,
  target: CardId,
  jago: readonly [CardId, CardId],
): EngineResult<CardId[]> {
  const match = state.currentMatch;
  if (!match) return { ok: false, error: 'game_not_active' };
  const result = validateDiscardTarget({
    initialHand: match.hands[seat] ?? [],
    finalTable: match.table[seat] ?? [],
    discard: match.discard,
    target,
    turnNumber: match.turn.number,
    playerCount: state.seats.length,
    jago,
  });
  return result.ok ? { ok: true, value: result.cards } : { ok: false, error: result.code };
}
