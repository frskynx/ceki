import {
  DEFAULT_RULES,
  getCardDetails,
  rankedSeats,
  type CardId,
  type GameState,
  type GameView,
  type MatchEndReason,
  type MatchScore,
} from '@ceki/engine';

export interface ResultPlayer {
  seat: number;
  playerId: string;
  name: string;
  rank: number;
  table: CardId[][];
  hand: CardId[];
  score: MatchScore;
  total: number;
  previousTotal: number;
  delta: number;
  isOvertaken: boolean;
  overtakenBy: string | null;
  isSelf: boolean;
}

export interface ResultModel {
  matchIndex: number;
  endReason: MatchEndReason;
  endSeat: number;
  finisherCard: CardId | null;
  players: ResultPlayer[];
  winnerSeat: number | null;
  leaderSeat: number;
  finished: boolean;
  viewerSeat: number | null;
  targetScore: number;
}

interface ScoreInput {
  seat: number;
  playerId: string;
  name: string;
  table: CardId[][];
  hand: CardId[];
}

interface BuildInput {
  matchIndex: number;
  endReason: MatchEndReason;
  endSeat: number;
  finisher: CardId | null;
  scores: readonly MatchScore[];
  seats: readonly ScoreInput[];
  totals: Record<number, number>;
  reachedAt: Record<number, number>;
  totalsPrev: Record<number, number>;
  overtaken: readonly number[];
  status: 'active' | 'finished';
  winnerSeat: number | null;
  viewerSeat: number | null;
}

function emptyScore(seat: number): MatchScore {
  return {
    seat,
    combo: 0,
    finisher: 0,
    unmatched: 0,
    trap: 0,
    explosion: 0,
    total: 0,
    groupedHand: [],
    unmatchedHand: [],
    trapCards: [],
  };
}

function findOvertaker(
  loser: number,
  scores: readonly MatchScore[],
  totals: Record<number, number>,
  totalsPrev: Record<number, number>,
): number | null {
  const loserPrev = totalsPrev[loser] ?? 0;
  const loserNow = totals[loser] ?? 0;
  let best: { seat: number; total: number; delta: number } | null = null;
  for (const score of scores) {
    if (score.seat === loser || score.total <= 0) continue;
    if (loserPrev <= (totalsPrev[score.seat] ?? 0)) continue;
    if (loserNow >= (totals[score.seat] ?? 0)) continue;
    const candidate = { seat: score.seat, total: totals[score.seat] ?? 0, delta: score.total };
    if (best === null || candidate.total > best.total || (candidate.total === best.total && candidate.delta > best.delta)) {
      best = candidate;
    }
  }
  return best?.seat ?? null;
}

function buildModel(input: BuildInput): ResultModel {
  const scoreBySeat = new Map(input.scores.map((score) => [score.seat, score]));
  const seatList = input.seats.map(({ seat }) => ({ seat }));
  const rankOrder = rankedSeats({
    seats: seatList,
    totals: input.totals,
    reachedAt: input.reachedAt,
    totalsPrev: input.totalsPrev,
  });
  const namesBySeat = new Map(input.seats.map((seat) => [seat.seat, seat.name]));
  const overtakenSet = new Set(input.overtaken);
  const finished = input.status === 'finished' && input.winnerSeat !== null;
  const winnerSeat = finished ? input.winnerSeat : null;
  const leaderSeat = winnerSeat ?? rankOrder[0] ?? 0;

  const players: ResultPlayer[] = input.seats.map((seat) => {
    const score = scoreBySeat.get(seat.seat) ?? emptyScore(seat.seat);
    const overtakerSeat = overtakenSet.has(seat.seat)
      ? findOvertaker(seat.seat, input.scores, input.totals, input.totalsPrev)
      : null;
    return {
      seat: seat.seat,
      playerId: seat.playerId,
      name: seat.name,
      rank: Math.max(1, rankOrder.indexOf(seat.seat) + 1),
      table: seat.table.map((group) => [...group]),
      hand: [...seat.hand],
      score: {
        ...score,
        groupedHand: score.groupedHand.map((group) => [...group]),
        unmatchedHand: [...score.unmatchedHand],
        trapCards: [...score.trapCards],
      },
      total: input.totals[seat.seat] ?? 0,
      previousTotal: input.totalsPrev[seat.seat] ?? 0,
      delta: score.total,
      isOvertaken: overtakenSet.has(seat.seat),
      overtakenBy: overtakerSeat === null ? null : namesBySeat.get(overtakerSeat) ?? null,
      isSelf: input.viewerSeat !== null && seat.seat === input.viewerSeat,
    };
  }).sort((left, right) => left.rank - right.rank || left.seat - right.seat);

  return {
    matchIndex: input.matchIndex,
    endReason: input.endReason,
    endSeat: input.endSeat,
    finisherCard: input.endReason === 'ceki' ? input.finisher : null,
    players,
    winnerSeat,
    leaderSeat,
    finished,
    viewerSeat: input.viewerSeat,
    targetScore: DEFAULT_RULES.targetScore,
  };
}

export function resultModelFromView(game: GameView, viewerSeat: number | null): ResultModel | null {
  const match = game.match;
  if (
    match === null ||
    match.status !== 'ended' ||
    match.endReason === null ||
    match.endSeat === null ||
    match.scores === null
  ) {
    return null;
  }
  return buildModel({
    matchIndex: match.matchIndex,
    endReason: match.endReason,
    endSeat: match.endSeat,
    finisher: match.finisher,
    scores: match.scores,
    seats: game.players.map((player) => ({
      seat: player.seat,
      playerId: player.playerId,
      name: player.name,
      table: player.table,
      hand: player.hand ?? [],
    })),
    totals: game.totals,
    reachedAt: game.reachedAt,
    totalsPrev: game.totalsPrev,
    overtaken: game.overtaken,
    status: game.status,
    winnerSeat: game.winnerSeat,
    viewerSeat: viewerSeat ?? game.viewer.seat,
  });
}

export function resultModelFromState(state: GameState, viewerSeat: number | null): ResultModel | null {
  const match = state.currentMatch;
  if (
    match === null ||
    match.status !== 'ended' ||
    match.endReason === null ||
    match.endSeat === null
  ) {
    return null;
  }
  const result = state.matches.find((entry) => entry.matchIndex === match.matchIndex) ??
    state.matches[state.matches.length - 1] ??
    null;
  if (result === null) return null;
  return buildModel({
    matchIndex: match.matchIndex,
    endReason: match.endReason,
    endSeat: match.endSeat,
    finisher: match.finisher,
    scores: result.scores,
    seats: state.seats.map((seat) => ({
      seat: seat.seat,
      playerId: seat.playerId,
      name: seat.name,
      table: match.table[seat.seat] ?? [],
      hand: match.hands[seat.seat] ?? [],
    })),
    totals: state.totals,
    reachedAt: state.reachedAt,
    totalsPrev: state.totalsPrev,
    overtaken: state.overtaken,
    status: state.status,
    winnerSeat: state.winnerSeat,
    viewerSeat,
  });
}

function trapCardValue(card: CardId): number {
  const rank = getCardDetails(card)?.rank;
  if (rank === 'A') return DEFAULT_RULES.trapPoints.ace;
  if (rank === 'J' || rank === 'Q' || rank === 'K') return DEFAULT_RULES.trapPoints.face;
  return DEFAULT_RULES.trapPoints.number;
}

export function scoreTrapEntries(model: ResultModel): Array<{ card: CardId; seat: number; name: string; value: number }> {
  const entries: Array<{ card: CardId; seat: number; name: string; value: number }> = [];
  for (const player of model.players) {
    for (const card of player.score.trapCards) {
      entries.push({ card, seat: player.seat, name: player.name, value: trapCardValue(card) });
    }
  }
  return entries;
}
