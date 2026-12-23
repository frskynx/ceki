export const TARGET_SCORE = 100;
export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 4;
export type PlayerCount = 3 | 4;
export const DECK_SIZE = 52;
export const TURN_TIMEOUT_MS = 90_000;
export const TAKEOVER_CODE_LENGTH = 4;
export const ROOM_CODE_LENGTH = 4;
export const LOBBY_COUNTDOWN_MS = 5_000;

export const HAND_LIMIT: Readonly<Record<PlayerCount, number>> = {
  3: 9,
  4: 7,
};

export interface PointValues {
  number: number;
  face: number;
  ace: number;
}

export const COMBO_POINTS: Readonly<PointValues> = {
  number: 1,
  face: 2,
  ace: 3,
};

export const FINISHER_POINTS: Readonly<PointValues> = {
  number: 5,
  face: 10,
  ace: 15,
};

export const UNMATCHED_POINTS: Readonly<PointValues> = {
  number: -1,
  face: -2,
  ace: -3,
};

export const TRAP_POINTS: Readonly<PointValues> = {
  number: -5,
  face: -10,
  ace: -15,
};

export const EXPLOSION_PENALTY = -25;

export interface Rules {
  targetScore: number;
  minPlayers: number;
  maxPlayers: number;
  handLimit: Readonly<Record<PlayerCount, number>>;
  comboPoints: Readonly<PointValues>;
  finisherPoints: Readonly<PointValues>;
  unmatchedPoints: Readonly<PointValues>;
  trapPoints: Readonly<PointValues>;
  explosionPenalty: number;
  turnTimeoutMs: number;
  takeoverCodeLength: number;
  roomCodeLength: number;
  lobbyCountdownMs: number;
}

export const DEFAULT_RULES: Readonly<Rules> = {
  targetScore: TARGET_SCORE,
  minPlayers: MIN_PLAYERS,
  maxPlayers: MAX_PLAYERS,
  handLimit: HAND_LIMIT,
  comboPoints: COMBO_POINTS,
  finisherPoints: FINISHER_POINTS,
  unmatchedPoints: UNMATCHED_POINTS,
  trapPoints: TRAP_POINTS,
  explosionPenalty: EXPLOSION_PENALTY,
  turnTimeoutMs: TURN_TIMEOUT_MS,
  takeoverCodeLength: TAKEOVER_CODE_LENGTH,
  roomCodeLength: ROOM_CODE_LENGTH,
  lobbyCountdownMs: LOBBY_COUNTDOWN_MS,
};
