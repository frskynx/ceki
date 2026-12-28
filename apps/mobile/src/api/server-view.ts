import { isCardId, type CardId, type GameView, type MatchEndReason, type MatchScore, type PublicSeatView, type PublicTurnState, type TurnDraw } from '@ceki/engine';
import type { RoomSeatView, ServerView } from '@ceki/shared';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value);
}

function isStringOrNull(value: unknown): value is string | null {
  return value === null || typeof value === 'string';
}

function isCard(value: unknown): value is CardId {
  return typeof value === 'string' && isCardId(value);
}

function isCardList(value: unknown): value is CardId[] {
  return Array.isArray(value) && value.every(isCard);
}

function isCardGroups(value: unknown): value is CardId[][] {
  return Array.isArray(value) && value.every(isCardList);
}

function isNumberMap(value: unknown): value is Record<number, number> {
  return isRecord(value) && Object.values(value).every((entry) => typeof entry === 'number' && Number.isFinite(entry));
}

function isSeat(value: unknown): value is RoomSeatView {
  return isRecord(value) && isInt(value.seat) && typeof value.playerId === 'string' &&
    typeof value.name === 'string' && typeof value.ready === 'boolean' &&
    typeof value.readyNext === 'boolean' && typeof value.connected === 'boolean' &&
    (value.controller === 'human' || value.controller === 'bot');
}

function decodeSeat(value: unknown): RoomSeatView | null {
  if (!isSeat(value)) return null;
  return {
    seat: value.seat,
    playerId: value.playerId,
    name: value.name,
    ready: value.ready,
    readyNext: value.readyNext,
    connected: value.connected,
    controller: value.controller,
  };
}

function decodeTurnDraw(value: unknown): TurnDraw | null | undefined {
  if (value === undefined) return undefined;
  if (!isRecord(value) || value.kind !== 'discard' || !isCard(value.target) ||
    !Array.isArray(value.jago) || value.jago.length !== 2 || !value.jago.every(isCard) ||
    !isCardList(value.above)) return null;
  return {
    kind: 'discard',
    target: value.target,
    jago: [value.jago[0]!, value.jago[1]!],
    above: [...value.above],
  };
}

function decodeTurn(value: unknown): PublicTurnState | null {
  if (!isRecord(value) || !isInt(value.number) || !isInt(value.seat) ||
    (value.phase !== 'draw' && value.phase !== 'arrange')) return null;
  const draw = decodeTurnDraw(value.draw);
  if (draw === null) return null;
  const turn: PublicTurnState = {
    number: value.number,
    seat: value.seat,
    phase: value.phase,
  };
  if (draw !== undefined) turn.draw = draw;
  return turn;
}

function decodePlayer(value: unknown): PublicSeatView | null {
  if (!isRecord(value) || !isInt(value.seat) || typeof value.playerId !== 'string' ||
    typeof value.name !== 'string' || !isInt(value.handCount) || value.handCount < 0 ||
    !isCardGroups(value.table) || typeof value.ceki !== 'boolean') return null;
  if (value.hand !== undefined && !isCardList(value.hand)) return null;
  if (value.pending !== undefined && !isCardGroups(value.pending)) return null;
  const player: PublicSeatView = {
    seat: value.seat,
    playerId: value.playerId,
    name: value.name,
    handCount: value.handCount,
    table: value.table.map((group) => [...group]),
    ceki: value.ceki,
  };
  if (value.hand !== undefined) player.hand = [...value.hand];
  if (value.pending !== undefined) player.pending = value.pending.map((group) => [...group]);
  return player;
}

function decodeScore(value: unknown): MatchScore | null {
  if (!isRecord(value) || !isInt(value.seat) || typeof value.combo !== 'number' ||
    typeof value.finisher !== 'number' || typeof value.unmatched !== 'number' ||
    typeof value.trap !== 'number' || typeof value.explosion !== 'number' ||
    typeof value.total !== 'number' || !isCardGroups(value.groupedHand) ||
    !isCardList(value.unmatchedHand) || !isCardList(value.trapCards)) return null;
  return {
    seat: value.seat,
    combo: value.combo,
    finisher: value.finisher,
    unmatched: value.unmatched,
    trap: value.trap,
    explosion: value.explosion,
    total: value.total,
    groupedHand: value.groupedHand.map((group) => [...group]),
    unmatchedHand: [...value.unmatchedHand],
    trapCards: [...value.trapCards],
  };
}

function isEndReasonOrNull(value: unknown): value is MatchEndReason | null {
  return value === null || value === 'ceki' || value === 'explosion' || value === 'deck_empty';
}

function decodeMatch(value: unknown): NonNullable<GameView['match']> | null {
  if (!isRecord(value) || !isInt(value.matchIndex) ||
    (value.status !== 'running' && value.status !== 'ended')) return null;
  if (!isEndReasonOrNull(value.endReason)) return null;
  if (!(value.endSeat === null || isInt(value.endSeat))) return null;
  if (!(value.finisher === null || isCard(value.finisher))) return null;
  if (!isInt(value.deckCount) || value.deckCount < 0 || !isCardList(value.discard)) return null;
  const turn = decodeTurn(value.turn);
  if (turn === null) return null;
  let scores: MatchScore[] | null = null;
  if (value.scores !== null) {
    if (!Array.isArray(value.scores)) return null;
    const decoded: MatchScore[] = [];
    for (const entry of value.scores) {
      const score = decodeScore(entry);
      if (score === null) return null;
      decoded.push(score);
    }
    scores = decoded;
  }
  return {
    matchIndex: value.matchIndex,
    status: value.status,
    endReason: value.endReason,
    endSeat: value.endSeat,
    finisher: value.finisher,
    deckCount: value.deckCount,
    discard: [...value.discard],
    turn,
    scores,
  };
}

function decodeGame(value: unknown): GameView | null {
  if (!isRecord(value) || value.phase !== 'in_game' || !isRecord(value.viewer)) return null;
  if (!(value.viewer.seat === null || isInt(value.viewer.seat))) return null;
  if (!(value.viewer.playerId === null || typeof value.viewer.playerId === 'string')) return null;
  if (value.status !== 'active' && value.status !== 'finished') return null;
  if (!Array.isArray(value.players)) return null;
  const players: PublicSeatView[] = [];
  for (const entry of value.players) {
    const player = decodePlayer(entry);
    if (player === null) return null;
    players.push(player);
  }
  const match = value.match === null ? null : decodeMatch(value.match);
  if (value.match !== null && match === null) return null;
  if (!isNumberMap(value.totals) || !isNumberMap(value.reachedAt) || !isNumberMap(value.totalsPrev) ||
    !Array.isArray(value.overtaken) || !value.overtaken.every(isInt) ||
    !(value.winnerSeat === null || isInt(value.winnerSeat))) return null;
  return {
    phase: 'in_game',
    viewer: { seat: value.viewer.seat, playerId: value.viewer.playerId },
    status: value.status,
    players,
    match,
    totals: { ...(value.totals as Record<number, number>) },
    reachedAt: { ...(value.reachedAt as Record<number, number>) },
    totalsPrev: { ...(value.totalsPrev as Record<number, number>) },
    overtaken: [...value.overtaken],
    winnerSeat: value.winnerSeat,
  };
}

export function decodeServerView(value: unknown): ServerView | null {
  if (!isRecord(value)) return null;
  if (value.phase !== 'idle' && value.phase !== 'waiting' && value.phase !== 'countdown' &&
    value.phase !== 'playing' && value.phase !== 'results' && value.phase !== 'burned') return null;
  if (!isStringOrNull(value.roomCode)) return null;
  if (!(value.viewerSeat === null || isInt(value.viewerSeat))) return null;
  if (!Array.isArray(value.seats)) return null;
  const seats: RoomSeatView[] = [];
  for (const entry of value.seats) {
    const seat = decodeSeat(entry);
    if (seat === null) return null;
    seats.push(seat);
  }
  if (!isStringOrNull(value.countdownEndsAt) || !isStringOrNull(value.turnDeadlineAt) ||
    typeof value.serverTime !== 'string') return null;
  const game = value.game === null ? null : decodeGame(value.game);
  if (value.game !== null && game === null) return null;
  if (value.takeoverChallenge !== undefined && typeof value.takeoverChallenge !== 'string') return null;

  const view: ServerView = {
    phase: value.phase,
    roomCode: value.roomCode,
    viewerSeat: value.viewerSeat,
    seats,
    countdownEndsAt: value.countdownEndsAt,
    turnDeadlineAt: value.turnDeadlineAt,
    serverTime: value.serverTime,
    game,
  };
  if (value.takeoverChallenge !== undefined) view.takeoverChallenge = value.takeoverChallenge;
  return view;
}

export function secondsRemainingFromDeadline(
  deadlineAt: string | null,
  serverTime: string,
  receivedAtMs: number,
  nowMs = Date.now(),
): number {
  if (deadlineAt === null) return 0;
  const serverTimeMs = Date.parse(serverTime);
  const deadlineMs = Date.parse(deadlineAt);
  if (!Number.isFinite(serverTimeMs) || !Number.isFinite(deadlineMs)) return 0;
  const remainingMs = deadlineMs - serverTimeMs - Math.max(0, nowMs - receivedAtMs);
  return Math.max(0, Math.ceil(remainingMs / 1000));
}
