import type { CardId } from './cards.js';

export interface GamePlayer {
  seat: number;
  playerId: string;
  name: string;
}

export type SeatState = GamePlayer;
export type JagoPair = readonly [CardId, CardId];

export interface TurnDraw {
  kind: 'discard';
  target: CardId;
  jago: JagoPair;
  above: CardId[];
}

export interface TurnState {
  number: number;
  seat: number;
  phase: 'draw' | 'arrange';
  draw: TurnDraw | null;
  drewLastDeckCard: boolean;
}

export interface Trap {
  makerSeat: number;
  card: CardId;
}

export interface PendingTrap extends Trap {
  cekiSeat: number;
}

export type MatchEndReason = 'ceki' | 'explosion' | 'deck_empty';

export interface MatchState {
  matchIndex: number;
  deck: CardId[];
  discard: CardId[];
  hands: Record<number, CardId[]>;
  table: Record<number, CardId[][]>;
  pending: { seat: number; groups: CardId[][] } | null;
  turn: TurnState;
  status: 'running' | 'ended';
  endReason: MatchEndReason | null;
  endSeat: number | null;
  finisher: CardId | null;
  traps: Trap[];
  ceki: Record<number, boolean>;
  pendingTrap: PendingTrap | null;
}

export interface MatchScore {
  seat: number;
  combo: number;
  finisher: number;
  unmatched: number;
  trap: number;
  explosion: number;
  total: number;
  groupedHand: CardId[][];
  unmatchedHand: CardId[];
  trapCards: CardId[];
}

export interface MatchResult {
  matchIndex: number;
  endReason: MatchEndReason;
  endSeat: number;
  finisher: CardId | null;
  scores: MatchScore[];
  overtaken: number[];
}

export type GameStatus = 'active' | 'finished';

export interface GameState {
  status: GameStatus;
  seats: SeatState[];
  matches: MatchResult[];
  currentMatch: MatchState | null;
  totals: Record<number, number>;
  reachedAt: Record<number, number>;
  totalsPrev: Record<number, number>;
  overtaken: number[];
  winnerSeat: number | null;
}

export interface EventBase {
  at: string;
}

export type GameEvent =
  | (EventBase & { type: 'match_started'; matchIndex: number; starterSeat: number; deck: CardId[] })
  | (EventBase & { type: 'drew_from_deck'; seat: number })
  | (EventBase & { type: 'drew_from_discard'; seat: number; target: CardId; jago: JagoPair })
  | (EventBase & { type: 'table_set'; seat: number; groups: CardId[][] })
  | (EventBase & { type: 'discarded'; seat: number; card: CardId })
  | (EventBase & {
      type: 'laid_down';
      seat: number;
      group: CardId[];
      turn: { number: number; seat: number; phase: 'draw' | 'arrange' };
    });

export interface GameRecord {
  schemaVersion: 1;
  gameId: string;
  createdAt: string;
  players: GamePlayer[];
  events: GameEvent[];
}

export type EngineError =
  | 'invalid_game'
  | 'bad_player_count'
  | 'invalid_deck'
  | 'bad_match_index'
  | 'bad_starter'
  | 'match_not_ended'
  | 'game_not_active'
  | 'invalid_event'
  | 'invalid_card'
  | 'invalid_combo'
  | 'card_not_available'
  | 'not_your_turn'
  | 'wrong_phase'
  | 'deck_empty'
  | 'too_early'
  | 'unknown_target'
  | 'no_jago'
  | 'jago_required'
  | 'jago_invalid'
  | 'reel_needs_seri'
  | 'lock_violated'
  | 'card_not_in_hand'
  | 'no_card_to_discard'
  | 'invalid_random';

export type EngineResult<T> = { ok: true; value: T } | { ok: false; error: EngineError };

export interface PublicSeatView {
  seat: number;
  playerId: string;
  name: string;
  handCount: number;
  hand?: CardId[];
  table: CardId[][];
  pending?: CardId[][];
  ceki: boolean;
}

export interface PublicTurnState {
  number: number;
  seat: number;
  phase: 'draw' | 'arrange';
  draw?: TurnDraw;
}

export interface GameView {
  phase: 'in_game';
  viewer: { seat: number | null; playerId: string | null };
  status: GameStatus;
  players: PublicSeatView[];
  match: null | {
    matchIndex: number;
    status: 'running' | 'ended';
    endReason: MatchEndReason | null;
    endSeat: number | null;
    finisher: CardId | null;
    deckCount: number;
    discard: CardId[];
    turn: PublicTurnState;
    scores: MatchScore[] | null;
  };
  totals: Record<number, number>;
  reachedAt: Record<number, number>;
  totalsPrev: Record<number, number>;
  overtaken: number[];
  winnerSeat: number | null;
}
