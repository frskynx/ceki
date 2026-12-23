import { timingSafeEqual } from 'node:crypto';
import { DEFAULT_RULES, reduceGame } from '@ceki/engine';
import type { Runtime } from './runtime.js';
import { getSeatForSession, nowIso } from './runtime.js';
import { HttpError } from './http-error.js';
import { SseManager } from './sse.js';
import { TimerService } from './timer.js';

export class TakeoverService {
  private readonly runtime: Runtime;
  private readonly sse: SseManager;
  private readonly timer: TimerService;

  constructor(runtime: Runtime, sse: SseManager, timer: TimerService) {
    this.runtime = runtime;
    this.sse = sse;
    this.timer = timer;
  }

  take(tokenHash: string, userId: string, suppliedCode: string): void {
    const membership = getSeatForSession(this.runtime, tokenHash);
    if (membership === null || membership.seat.userId !== userId || membership.seat.controller !== 'bot') {
      throw new HttpError('takeover_not_available', 409);
    }
    const room = this.runtime.store.room(membership.roomCode);
    const storedGame = this.runtime.store.gameForRoom(membership.roomCode);
    if (room?.status !== 'playing' || storedGame?.status !== 'active') {
      throw new HttpError('takeover_not_available', 409);
    }
    const replay = reduceGame(storedGame.record);
    if (!replay.ok || replay.value.currentMatch?.status !== 'running') {
      throw new HttpError('takeover_not_available', 409);
    }

    const key = `${membership.roomCode}:${tokenHash}`;
    const expected = this.runtime.takeoverCodes.get(key);
    const supplied = Buffer.from(suppliedCode, 'utf8');
    const expectedBytes = Buffer.from(expected ?? '', 'utf8');
    if (expected === undefined || supplied.length !== expectedBytes.length || !timingSafeEqual(supplied, expectedBytes)) {
      throw new HttpError('takeover_code_invalid', 400);
    }

    const isCurrentTurn = replay.value.currentMatch.turn.seat === membership.seat.seat;
    const deadline = isCurrentTurn
      ? new Date(this.runtime.clock.now() + DEFAULT_RULES.turnTimeoutMs).toISOString()
      : room.turnDeadlineAt;
    this.runtime.store.transaction(() => {
      this.runtime.store.db.prepare(`
        UPDATE room_seats SET controller = 'human', bot_since = NULL
        WHERE room_code = ? AND seat = ? AND session_hash = ? AND controller = 'bot'
      `).run(membership.roomCode, membership.seat.seat, tokenHash);
      this.runtime.store.db.prepare('UPDATE rooms SET turn_deadline_at = ?, updated_at = ? WHERE code = ?')
        .run(deadline, nowIso(this.runtime), membership.roomCode);
    });
    this.runtime.takeoverCodes.delete(key);
    this.timer.scheduleRoom(membership.roomCode);
    this.sse.broadcastAll();
  }
}
