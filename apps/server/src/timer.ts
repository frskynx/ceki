import { DEFAULT_RULES, reduceGame } from '@ceki/engine';
import type { GameEvent } from '@ceki/engine';
import type { Runtime } from './runtime.js';
import { clearRoomTask, nowIso, serializeRoom } from './runtime.js';
import type { RoomRow } from './store.js';

export interface TimerCallbacks {
  startMatch(roomCode: string): void | Promise<void>;
  startNextMatch(roomCode: string): void | Promise<void>;
  timeout(roomCode: string): void | Promise<void>;
  botTurn(roomCode: string): void | Promise<void>;
  broadcast(): void;
}

function turnStart(events: readonly GameEvent[]): number | null {
  for (let index = events.length - 1; index >= 0; index -= 1) {
    const event = events[index];
    if (event?.type === 'match_started' || event?.type === 'discarded') {
      const at = Date.parse(event.at);
      return Number.isFinite(at) ? at : null;
    }
  }
  return null;
}

export class TimerService {
  private readonly runtime: Runtime;
  private callbacks: TimerCallbacks | null = null;

  constructor(runtime: Runtime) {
    this.runtime = runtime;
  }

  setCallbacks(callbacks: TimerCallbacks): void {
    this.callbacks = callbacks;
  }

  async recover(): Promise<void> {
    const rooms = this.runtime.store.activeRooms();
    for (const room of rooms) {
      try {
        if (room.status === 'countdown') {
          this.runtime.store.db.prepare(`
            UPDATE rooms SET status = 'waiting', countdown_ends_at = NULL, turn_deadline_at = NULL, updated_at = ?
            WHERE code = ?
          `).run(nowIso(this.runtime), room.code);
          this.callbacks?.broadcast();
        }
        const current = this.runtime.store.room(room.code);
        if (current?.status === 'playing') this.recoverGame(current);
        this.scheduleRoom(room.code);
      } catch (error) {
        this.runtime.app.log.error({ err: error, roomCode: room.code }, 'Unable to recover room; closing it without changing game events');
        this.runtime.store.db.prepare("UPDATE rooms SET status = 'closed', countdown_ends_at = NULL, turn_deadline_at = NULL, updated_at = ? WHERE code = ?")
          .run(nowIso(this.runtime), room.code);
        clearRoomTask(this.runtime, room.code);
      }
    }
  }

  scheduleRoom(roomCode: string): void {
    clearRoomTask(this.runtime, roomCode);
    if (this.runtime.closed || this.callbacks === null) return;
    const room = this.runtime.store.room(roomCode);
    if (room === null) return;

    if (room.status === 'countdown' && room.countdownEndsAt !== null) {
      this.schedule(roomCode, Math.max(0, Date.parse(room.countdownEndsAt) - this.runtime.clock.now()), () => this.callbacks?.startMatch(roomCode));
      return;
    }
    if (room.status === 'results' && room.countdownEndsAt !== null) {
      this.schedule(roomCode, Math.max(0, Date.parse(room.countdownEndsAt) - this.runtime.clock.now()), () => this.callbacks?.startNextMatch(roomCode));
      return;
    }
    if (room.status !== 'playing') return;

    const game = this.runtime.store.gameForRoom(roomCode);
    if (game === null) return;
    const replay = reduceGame(game.record);
    if (!replay.ok || replay.value.currentMatch?.status !== 'running') return;
    const seat = this.runtime.store.seats(roomCode).find((candidate) => candidate.seat === replay.value.currentMatch?.turn.seat);
    if (seat?.controller === 'bot') {
      this.schedule(roomCode, 0, () => this.callbacks?.botTurn(roomCode));
      return;
    }
    const deadline = room.turnDeadlineAt === null
      ? (turnStart(game.record.events) ?? this.runtime.clock.now()) + DEFAULT_RULES.turnTimeoutMs
      : Date.parse(room.turnDeadlineAt);
    this.schedule(roomCode, Math.max(0, deadline - this.runtime.clock.now()), () => this.callbacks?.timeout(roomCode));
  }

  private recoverGame(room: RoomRow): void {
    const game = this.runtime.store.gameForRoom(room.code);
    if (game === null || game.status !== 'active') return;
    const replay = reduceGame(game.record);
    if (!replay.ok) {
      this.runtime.app.log.error({ roomCode: room.code, error: replay.error }, 'Unable to replay active room; closing room without changing game events');
      this.runtime.store.db.prepare("UPDATE rooms SET status = 'closed', turn_deadline_at = NULL, updated_at = ? WHERE code = ?")
        .run(nowIso(this.runtime), room.code);
      return;
    }
    const state = replay.value;
    if (state.status !== 'active' || state.currentMatch?.status !== 'running') return;
    const seats = this.runtime.store.seats(room.code);
    if (seats.length > 0 && seats.every((seat) => seat.controller === 'bot')) {
      this.runtime.store.transaction(() => {
        this.runtime.store.db.prepare("UPDATE games SET status = 'burned' WHERE id = ?").run(game.record.gameId);
        this.runtime.store.db.prepare("UPDATE rooms SET status = 'burned', turn_deadline_at = NULL, updated_at = ? WHERE code = ?")
          .run(nowIso(this.runtime), room.code);
      });
      return;
    }
    const currentSeat = seats.find((seat) => seat.seat === state.currentMatch?.turn.seat);
    const fallbackStart = turnStart(game.record.events);
    const deadline = currentSeat?.controller === 'bot'
      ? null
      : room.turnDeadlineAt ?? (fallbackStart === null ? null : new Date(fallbackStart + DEFAULT_RULES.turnTimeoutMs).toISOString());
    this.runtime.store.db.prepare('UPDATE rooms SET turn_deadline_at = ? WHERE code = ?').run(deadline, room.code);
  }

  private schedule(roomCode: string, delayMs: number, operation: () => void | Promise<void>): void {
    const task = this.runtime.clock.schedule(() => {
      this.runtime.roomTasks.delete(roomCode);
      void serializeRoom(this.runtime, roomCode, async () => {
        await operation();
        this.scheduleRoom(roomCode);
      }).catch((error: unknown) => {
        this.runtime.app.log.error({ err: error, roomCode }, 'Scheduled room task failed');
        this.scheduleRoom(roomCode);
      });
    }, delayMs);
    this.runtime.roomTasks.set(roomCode, task);
  }
}
