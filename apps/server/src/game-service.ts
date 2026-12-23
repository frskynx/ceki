import {
  applyGameEvent,
  chooseReplacementAction,
  createInitialGameState,
  createPlayerEvent,
  DEFAULT_RULES,
  nextStarterSeat,
  reduceGame,
} from '@ceki/engine';
import type { GameEvent, GameRecord, GameState, PlayerAction } from '@ceki/engine';
import type { Runtime } from './runtime.js';
import { gameId, getSeatForSession, isConnected, nowIso } from './runtime.js';
import { HttpError } from './http-error.js';
import { SseManager } from './sse.js';
import type { RoomSeatRow, StoredGame } from './store.js';

function insertEvent(runtime: Runtime, gameId: string, seq: number, event: GameEvent): void {
  runtime.store.db.prepare('INSERT INTO game_events(game_id,seq,at,type,event_json) VALUES(?,?,?,?,?)')
    .run(gameId, seq, event.at, event.type, JSON.stringify(event));
}

function replay(game: StoredGame): GameState {
  const result = reduceGame(game.record);
  if (!result.ok) throw new HttpError(result.error, 500);
  return result.value;
}

function applyEvent(state: GameState, event: GameEvent): GameState {
  const result = applyGameEvent(state, event);
  if (!result.ok) throw new HttpError(result.error, 400);
  return result.value;
}

function currentGame(runtime: Runtime, roomCode: string): StoredGame {
  const game = runtime.store.gameForRoom(roomCode);
  if (game === null) throw new HttpError('game_in_progress', 409);
  return game;
}

function playerActionError(error: string): HttpError {
  return new HttpError(error as ConstructorParameters<typeof HttpError>[0], 400);
}

function insertMatchStart(runtime: Runtime, record: GameRecord, event: Extract<GameEvent, { type: 'match_started' }>): void {
  insertEvent(runtime, record.gameId, record.events.length + 1, event);
  runtime.store.db.prepare('UPDATE games SET event_count = event_count + 1 WHERE id = ?').run(record.gameId);
}

function deadlineFor(
  state: GameState,
  seats: readonly RoomSeatRow[],
  roomStatus: string,
  now: number,
): string | null {
  const match = state.currentMatch;
  if (roomStatus !== 'playing' || state.status !== 'active' || match?.status !== 'running') return null;
  const seat = seats.find((candidate) => candidate.seat === match.turn.seat);
  return seat?.controller === 'bot' ? null : new Date(now + DEFAULT_RULES.turnTimeoutMs).toISOString();
}

export class GameService {
  private readonly runtime: Runtime;
  private readonly sse: SseManager;
  private scheduleRoom: ((roomCode: string) => void) | null = null;

  constructor(runtime: Runtime, sse: SseManager) {
    this.runtime = runtime;
    this.sse = sse;
  }

  setRoomScheduler(scheduleRoom: (roomCode: string) => void): void {
    this.scheduleRoom = scheduleRoom;
  }

  startFirstMatch(roomCode: string): void {
    const room = this.runtime.store.room(roomCode);
    if (room === null || room.status !== 'countdown' || room.countdownEndsAt === null) return;
    if (Date.parse(room.countdownEndsAt) > this.runtime.clock.now()) return;
    const seats = this.runtime.store.seats(roomCode);
    if (seats.length < DEFAULT_RULES.minPlayers || seats.length > DEFAULT_RULES.maxPlayers ||
      seats.some((seat) => !seat.ready || !isConnected(this.runtime, seat.sessionHash))) return;

    const players = seats.map((seat) => ({ seat: seat.seat, playerId: seat.userId, name: seat.displayName }));
    const initial = createInitialGameState(players);
    if (!initial.ok) throw new HttpError(initial.error, 400);
    const now = this.runtime.clock.now();
    const at = new Date(now).toISOString();
    const record: GameRecord = {
      schemaVersion: 1,
      gameId: gameId(),
      createdAt: at,
      players,
      events: [],
    };
    const event: Extract<GameEvent, { type: 'match_started' }> = {
      type: 'match_started', matchIndex: 1, starterSeat: 0, deck: this.runtime.deckFactory(), at,
    };
    const state = applyEvent(initial.value, event);
    this.runtime.store.transaction(() => {
      this.runtime.store.db.prepare(`
        INSERT INTO games(id,room_code,status,schema_version,created_at,ended_at,event_count)
        VALUES(?,?,'active',1,?,NULL,1)
      `).run(record.gameId, roomCode, at);
      for (const player of players) {
        const seat = seats.find((candidate) => candidate.seat === player.seat);
        if (seat === undefined) throw new Error('Missing room seat while starting the game.');
        this.runtime.store.db.prepare('INSERT INTO game_players(game_id,seat,user_id,display_name) VALUES(?,?,?,?)')
          .run(record.gameId, player.seat, player.playerId, player.name);
      }
      insertEvent(this.runtime, record.gameId, 1, event);
      this.runtime.store.db.prepare(`
        UPDATE rooms SET active_game_id = ?, status = 'playing', countdown_ends_at = NULL,
          turn_deadline_at = ?, updated_at = ? WHERE code = ?
      `).run(record.gameId, new Date(now + DEFAULT_RULES.turnTimeoutMs).toISOString(), at, roomCode);
    });
    void state;
    this.changed(roomCode);
  }

  startNextMatch(roomCode: string): void {
    const room = this.runtime.store.room(roomCode);
    if (room === null || room.status !== 'results' || room.countdownEndsAt === null) return;
    const now = this.runtime.clock.now();
    if (Date.parse(room.countdownEndsAt) > now) return;
    const seats = this.runtime.store.seats(roomCode);
    if (seats.length < DEFAULT_RULES.minPlayers || !seats.every((seat) => seat.readyNext)) return;
    const game = currentGame(this.runtime, roomCode);
    const state = replay(game);
    if (state.status !== 'active' || state.currentMatch?.status !== 'ended') {
      throw new HttpError('ready_next_not_available', 409);
    }
    const at = new Date(now).toISOString();
    const event: Extract<GameEvent, { type: 'match_started' }> = {
      type: 'match_started',
      matchIndex: (state.currentMatch?.matchIndex ?? 0) + 1,
      starterSeat: nextStarterSeat(state),
      deck: this.runtime.deckFactory(),
      at,
    };
    const next = applyEvent(state, event);
    const nextSeats = seats.map((seat) => ({ ...seat, readyNext: false }));
    const deadline = deadlineFor(next, nextSeats, 'playing', now);

    this.runtime.store.transaction(() => {
      insertMatchStart(this.runtime, game.record, event);
      this.runtime.store.db.prepare('UPDATE room_seats SET ready_next = 0 WHERE room_code = ?').run(roomCode);
      this.runtime.store.db.prepare(`
        UPDATE rooms SET status = 'playing', countdown_ends_at = NULL, turn_deadline_at = ?, updated_at = ?
        WHERE code = ?
      `).run(deadline, at, roomCode);
    });
    this.changed(roomCode);
  }

  action(tokenHash: string, userId: string, action: PlayerAction): void {
    const membership = getSeatForSession(this.runtime, tokenHash);
    if (membership === null || membership.seat.userId !== userId) throw new HttpError('not_in_room', 403);
    const { roomCode, seat } = membership;
    const room = this.runtime.store.room(roomCode);
    if (room === null || room.status === 'burned') throw new HttpError('room_burned', 410);
    if (room.status !== 'playing') throw new HttpError('game_in_progress', 409);
    if (seat.controller === 'bot') throw new HttpError('takeover_not_available', 409);

    const game = currentGame(this.runtime, roomCode);
    if (game.status !== 'active') throw new HttpError('game_in_progress', 409);
    const state = replay(game);
    const at = nowIso(this.runtime);
    const created = createPlayerEvent(state, seat.seat, action, at);
    if (!created.ok) throw playerActionError(created.error);
    const next = applyEvent(state, created.value);
    this.persistAction(roomCode, game, [created.value], next, this.runtime.clock.now());
  }

  timeout(roomCode: string): void {
    const room = this.runtime.store.room(roomCode);
    if (room === null || room.status !== 'playing') return;
    const game = currentGame(this.runtime, roomCode);
    if (game.status !== 'active') return;
    let state = replay(game);
    const match = state.currentMatch;
    if (match === null || match.status !== 'running') return;
    const seatRow = this.runtime.store.seats(roomCode).find((seat) => seat.seat === match.turn.seat);
    if (seatRow === undefined || seatRow.controller === 'bot') return;
    if (room.turnDeadlineAt !== null && Date.parse(room.turnDeadlineAt) > this.runtime.clock.now()) return;

    const events: GameEvent[] = [];
    const at = nowIso(this.runtime);
    if (match.turn.phase === 'draw') {
      state = this.applyAutomatic(state, seatRow.seat, { type: 'draw_deck' }, at, events);
    } else if (match.turn.draw !== null) {
      const group = [...match.turn.draw.jago, match.turn.draw.target];
      state = this.applyAutomatic(state, seatRow.seat, { type: 'table_set', groups: [group] }, at, events);
    }
    const discard = chooseReplacementAction(state, this.runtime.randomIndex);
    if (!discard.ok || discard.value.type !== 'discard') throw new HttpError(discard.ok ? 'bad_request' : discard.error, 500);
    state = this.applyAutomatic(state, seatRow.seat, discard.value, at, events);

    const disconnected = !isConnected(this.runtime, seatRow.sessionHash);
    const seats = this.runtime.store.seats(roomCode);
    const allBot = disconnected && seats.every((seat) => seat.seat === seatRow.seat || seat.controller === 'bot');
    this.persistAction(roomCode, game, events, state, this.runtime.clock.now(), {
      botSeat: disconnected ? seatRow.seat : null,
      burn: allBot,
    });
  }

  botTurn(roomCode: string): void {
    const room = this.runtime.store.room(roomCode);
    if (room === null || room.status !== 'playing') return;
    const game = currentGame(this.runtime, roomCode);
    if (game.status !== 'active') return;
    let state = replay(game);
    const match = state.currentMatch;
    if (match === null || match.status !== 'running') return;
    const seat = this.runtime.store.seats(roomCode).find((candidate) => candidate.seat === match.turn.seat);
    if (seat?.controller !== 'bot') return;

    const events: GameEvent[] = [];
    const at = nowIso(this.runtime);
    if (match.turn.phase === 'draw') state = this.applyAutomatic(state, seat.seat, { type: 'draw_deck' }, at, events);
    const action = chooseReplacementAction(state, this.runtime.randomIndex);
    if (!action.ok || action.value.type !== 'discard') throw new HttpError(action.ok ? 'bad_request' : action.error, 500);
    state = this.applyAutomatic(state, seat.seat, action.value, at, events);
    this.persistAction(roomCode, game, events, state, this.runtime.clock.now());
  }

  private applyAutomatic(state: GameState, seat: number, action: PlayerAction, at: string, events: GameEvent[]): GameState {
    const event = createPlayerEvent(state, seat, action, at);
    if (!event.ok) throw new HttpError(event.error, 500);
    events.push(event.value);
    return applyEvent(state, event.value);
  }

  private persistAction(
    roomCode: string,
    game: StoredGame,
    events: readonly GameEvent[],
    state: GameState,
    now: number,
    options: { botSeat?: number | null; burn?: boolean } = {},
  ): void {
    const room = this.runtime.store.room(roomCode);
    if (room === null) throw new HttpError('room_not_found', 404);
    const seats = this.runtime.store.seats(roomCode);
    const nextStatus = options.burn === true
      ? 'burned'
      : state.status === 'finished'
        ? 'closed'
        : state.currentMatch?.status === 'ended'
          ? 'results'
          : 'playing';
    const effectiveSeats = options.botSeat === undefined || options.botSeat === null
      ? seats
      : seats.map((seat) => seat.seat === options.botSeat ? { ...seat, controller: 'bot' as const } : seat);
    const previous = reduceGame(game.record);
    const previousMatch = previous.ok ? previous.value.currentMatch : null;
    const currentMatch = state.currentMatch;
    const sameTurn = previousMatch?.status === 'running' && currentMatch?.status === 'running' &&
      previousMatch.matchIndex === currentMatch.matchIndex &&
      previousMatch.turn.number === currentMatch.turn.number && previousMatch.turn.seat === currentMatch.turn.seat;
    const currentSeat = currentMatch === null
      ? undefined
      : effectiveSeats.find((seat) => seat.seat === currentMatch.turn.seat);
    const deadline = nextStatus !== 'playing' || currentSeat?.controller === 'bot'
      ? null
      : sameTurn && room.turnDeadlineAt !== null
        ? room.turnDeadlineAt
        : deadlineFor(state, effectiveSeats, 'playing', now);
    const at = new Date(now).toISOString();

    this.runtime.store.transaction(() => {
      events.forEach((event, index) => insertEvent(this.runtime, game.record.gameId, game.eventCount + index + 1, event));
      const gameStatus = options.burn === true ? 'burned' : state.status === 'finished' ? 'finished' : 'active';
      this.runtime.store.db.prepare('UPDATE games SET status = ?, ended_at = ?, event_count = event_count + ? WHERE id = ?')
        .run(gameStatus, gameStatus === 'finished' ? at : null, events.length, game.record.gameId);
      this.runtime.store.db.prepare(`
        UPDATE rooms SET status = ?, countdown_ends_at = NULL, turn_deadline_at = ?, updated_at = ? WHERE code = ?
      `).run(nextStatus, deadline, at, roomCode);
      if (options.botSeat !== undefined && options.botSeat !== null) {
        this.runtime.store.db.prepare('UPDATE room_seats SET controller = ?, bot_since = ? WHERE room_code = ? AND seat = ?')
          .run('bot', at, roomCode, options.botSeat);
      }
      if (options.burn === true) {
        this.runtime.store.db.prepare("UPDATE room_seats SET controller = 'bot', bot_since = COALESCE(bot_since, ?) WHERE room_code = ?")
          .run(at, roomCode);
      } else if (nextStatus === 'results' || nextStatus === 'closed') {
        this.runtime.store.db.prepare("UPDATE room_seats SET controller = 'human', bot_since = NULL WHERE room_code = ?")
          .run(roomCode);
      }
    });
    this.changed(roomCode);
  }

  private changed(roomCode: string): void {
    this.sse.broadcastAll();
    this.scheduleRoom?.(roomCode);
  }
}
