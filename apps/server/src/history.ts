import { rankedSeats, reduceGame } from '@ceki/engine';
import type { HistoryGame, HistoryItem, HistoryMatch } from '@ceki/shared';
import type { Store, StoredGame } from './store.js';
import { HttpError } from './http-error.js';

export interface HistoryPage {
  cursor: number;
  limit: number;
}

function parseQueryInteger(input: unknown, fallback: number): number {
  if (input === undefined) return fallback;
  if (typeof input !== 'string' || !/^(0|[1-9][0-9]*)$/.test(input)) {
    throw new HttpError('bad_request', 400);
  }
  const value = Number(input);
  if (!Number.isSafeInteger(value)) throw new HttpError('bad_request', 400);
  return value;
}

function historyItem(game: StoredGame, userId: string): HistoryItem | null {
  if (game.status !== 'finished' || game.endedAt === null) return null;
  const replay = reduceGame(game.record);
  if (!replay.ok || replay.value.status !== 'finished' || replay.value.winnerSeat === null) return null;
  const player = replay.value.seats.find((seat) => seat.playerId === userId);
  if (player === undefined) return null;
  const position = rankedSeats(replay.value).indexOf(player.seat);
  if (position < 0) return null;
  return {
    gameId: game.record.gameId,
    position: position + 1,
    playerName: player.name,
    coPlayers: replay.value.seats.filter((seat) => seat.seat !== player.seat).map((seat) => seat.name),
    endedAt: game.endedAt,
    source: 'custom_room',
  };
}

function historyMatches(game: StoredGame): HistoryMatch[] {
  const replay = reduceGame(game.record);
  if (!replay.ok || replay.value.status !== 'finished') throw new HttpError('history_not_found', 404);
  return replay.value.matches.map((match) => ({
    matchIndex: match.matchIndex,
    scores: match.scores.map(({ seat, combo, finisher, unmatched, trap, explosion, total }) => ({
      seat, combo, finisher, unmatched, trap, explosion, total,
    })),
  }));
}

export class HistoryService {
  private readonly store: Store;

  constructor(store: Store) {
    this.store = store;
  }

  parsePage(cursorInput: unknown, limitInput: unknown): HistoryPage {
    const cursor = parseQueryInteger(cursorInput, 0);
    const limit = parseQueryInteger(limitInput, 20);
    if (cursor < 0 || limit < 1 || limit > 50) throw new HttpError('bad_request', 400);
    return { cursor, limit };
  }

  list(userId: string, cursor: number, limit: number): { items: HistoryItem[]; nextCursor: string | null } {
    const rows = this.store.db.prepare(`
      SELECT g.id FROM games g
      INNER JOIN game_players p ON p.game_id = g.id
      WHERE p.user_id = ? AND g.status = 'finished'
      ORDER BY g.ended_at DESC, g.created_at DESC, g.id DESC
    `).all(userId);
    const items: HistoryItem[] = [];
    for (const row of rows) {
      if (typeof row.id !== 'string') continue;
      let game: StoredGame | null;
      try {
        game = this.store.game(row.id);
      } catch {
        continue;
      }
      if (game === null) continue;
      const item = historyItem(game, userId);
      if (item !== null) items.push(item);
    }
    const page = items.slice(cursor, cursor + limit);
    const nextCursor = cursor + page.length < items.length ? String(cursor + page.length) : null;
    return { items: page, nextCursor };
  }

  detail(userId: string, gameId: string): HistoryGame {
    let game: StoredGame | null;
    try {
      game = this.store.game(gameId);
    } catch {
      throw new HttpError('history_not_found', 404);
    }
    if (game === null || game.status !== 'finished' || !game.record.players.some((player) => player.playerId === userId)) {
      throw new HttpError('history_not_found', 404);
    }
    const replay = reduceGame(game.record);
    if (!replay.ok || replay.value.status !== 'finished' || replay.value.winnerSeat === null || game.endedAt === null) {
      throw new HttpError('history_not_found', 404);
    }
    const seat = replay.value.seats.find((player) => player.playerId === userId)?.seat;
    const position = seat === undefined ? -1 : rankedSeats(replay.value).indexOf(seat);
    const winner = replay.value.seats.find((player) => player.seat === replay.value.winnerSeat);
    if (position < 0 || winner === undefined) throw new HttpError('history_not_found', 404);
    return {
      gameId,
      position: position + 1,
      winnerName: winner.name,
      players: replay.value.seats.map(({ seat: playerSeat, name }) => ({ seat: playerSeat, name })),
      matches: historyMatches(game),
      endedAt: game.endedAt,
      source: 'custom_room',
    };
  }
}
