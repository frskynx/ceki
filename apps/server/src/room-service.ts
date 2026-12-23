import { DEFAULT_RULES, ROOM_CODE_LENGTH } from '@ceki/engine';
import type { Runtime } from './runtime.js';
import { getSeatForSession, nowIso } from './runtime.js';
import { normalizeName, nameKey } from './names.js';
import { HttpError } from './http-error.js';
import { SseManager } from './sse.js';
import { TimerService } from './timer.js';
import { LobbyService } from './lobby.js';

import type { UserView } from '@ceki/shared';
import type { RoomSeatRow } from './store.js';

export class RoomService {
  private readonly runtime: Runtime;
  private readonly sse: SseManager;
  private readonly timer: TimerService;
  private readonly lobby: LobbyService;

  constructor(runtime: Runtime, sse: SseManager, timer: TimerService, lobby: LobbyService) {
    this.runtime = runtime;
    this.sse = sse;
    this.timer = timer;
    this.lobby = lobby;
  }

  create(tokenHash: string, user: UserView, nameInput: unknown): { roomCode: string } {
    const candidate = nameInput === undefined ? { ok: true as const, value: user.displayName } : normalizeName(nameInput);
    if (!candidate.ok) throw new HttpError('invalid_name', 400);
    const now = nowIso(this.runtime);
    let code: string | null = null;

    this.runtime.store.transaction(() => {
      const seated = this.runtime.store.db.prepare(`
        SELECT 1 AS found FROM room_seats rs JOIN rooms r ON r.code = rs.room_code
        WHERE rs.user_id = ? AND r.status IN ('waiting','countdown','playing','results') LIMIT 1
      `).get(user.id);
      if (seated !== undefined) throw new HttpError('already_in_room', 409);
      if (this.runtime.store.activeRooms().length > 0) throw new HttpError('room_exists', 409);

      for (let attempt = 0; attempt < 32; attempt += 1) {
        const proposed = this.runtime.roomCodeFactory();
        if (proposed.length !== ROOM_CODE_LENGTH || !/^[A-Z0-9]+$/.test(proposed)) continue;
        const exists = this.runtime.store.db.prepare('SELECT 1 AS found FROM rooms WHERE code = ?').get(proposed);
        if (exists === undefined) {
          code = proposed;
          break;
        }
      }
      if (code === null) throw new HttpError('bad_request', 500);
      this.runtime.store.db.prepare(`
        INSERT INTO rooms(code,status,active_game_id,countdown_ends_at,turn_deadline_at,created_at,updated_at)
        VALUES(?,'waiting',NULL,NULL,NULL,?,?)
      `).run(code, now, now);
      this.runtime.store.db.prepare(`
        INSERT INTO room_seats(room_code,seat,user_id,session_hash,display_name,ready,ready_next,controller,bot_since)
        VALUES(?,0,?,?,?,0,0,'human',NULL)
      `).run(code, user.id, tokenHash, candidate.value);
    });
    if (code === null) throw new HttpError('bad_request', 500);
    this.sse.broadcastAll();
    return { roomCode: code };
  }

  join(tokenHash: string, user: UserView, codeInput: unknown, nameInput: unknown): { roomCode: string } {
    if (typeof codeInput !== 'string') throw new HttpError('invalid_room_code', 400);
    const code = codeInput.trim().toUpperCase();
    if (code.length !== ROOM_CODE_LENGTH || !/^[A-Z0-9]+$/.test(code)) throw new HttpError('invalid_room_code', 400);
    const candidate = nameInput === undefined ? { ok: true as const, value: user.displayName } : normalizeName(nameInput);
    if (!candidate.ok) throw new HttpError('invalid_name', 400);

    this.runtime.store.transaction(() => {
      const seated = this.runtime.store.db.prepare(`
        SELECT 1 AS found FROM room_seats rs JOIN rooms r ON r.code = rs.room_code
        WHERE rs.user_id = ? AND r.status IN ('waiting','countdown','playing','results') LIMIT 1
      `).get(user.id);
      if (seated !== undefined) throw new HttpError('already_in_room', 409);
      const room = this.runtime.store.room(code);
      if (room === null) throw new HttpError('room_not_found', 404);
      if (room.status === 'playing' || room.status === 'results') throw new HttpError('game_in_progress', 409);
      if (room.status !== 'waiting' && room.status !== 'countdown') throw new HttpError('room_not_found', 404);
      const seats = this.runtime.store.seats(code);
      if (seats.length >= DEFAULT_RULES.maxPlayers) throw new HttpError('room_full', 409);
      if (seats.some((seat) => nameKey(seat.displayName) === nameKey(candidate.value))) throw new HttpError('name_taken', 409);
      const seatNumber = seats.length;
      this.runtime.store.db.prepare(`
        INSERT INTO room_seats(room_code,seat,user_id,session_hash,display_name,ready,ready_next,controller,bot_since)
        VALUES(?,?,?,?,?,0,0,'human',NULL)
      `).run(code, seatNumber, user.id, tokenHash, candidate.value);
      this.runtime.store.db.prepare("UPDATE rooms SET status = 'waiting', countdown_ends_at = NULL, updated_at = ? WHERE code = ?")
        .run(nowIso(this.runtime), code);
    });
    this.lobby.reconcile(code);
    this.sse.broadcastAll();
    return { roomCode: code };
  }

  ready(tokenHash: string, userId: string, ready: boolean): void {
    const membership = this.requireMembership(tokenHash, userId);
    const room = this.runtime.store.room(membership.roomCode);
    if (room === null || (room.status !== 'waiting' && room.status !== 'countdown')) {
      throw new HttpError('game_in_progress', 409);
    }
    this.runtime.store.db.prepare('UPDATE room_seats SET ready = ? WHERE room_code = ? AND seat = ? AND session_hash = ?')
      .run(ready ? 1 : 0, membership.roomCode, membership.seat.seat, tokenHash);
    this.lobby.reconcile(membership.roomCode);
    this.sse.broadcastAll();
  }

  readyNext(tokenHash: string, userId: string): void {
    const membership = this.requireMembership(tokenHash, userId);
    const room = this.runtime.store.room(membership.roomCode);
    if (room === null || room.status !== 'results') throw new HttpError('ready_next_not_available', 409);
    this.runtime.store.db.prepare('UPDATE room_seats SET ready_next = 1 WHERE room_code = ? AND seat = ? AND session_hash = ?')
      .run(membership.roomCode, membership.seat.seat, tokenHash);
    const seats = this.runtime.store.seats(membership.roomCode);
    if (seats.length >= DEFAULT_RULES.minPlayers && seats.every((seat) => seat.readyNext) && room.countdownEndsAt === null) {
      const now = this.runtime.clock.now();
      const endsAt = new Date(now + DEFAULT_RULES.lobbyCountdownMs).toISOString();
      this.runtime.store.db.prepare('UPDATE rooms SET countdown_ends_at = ?, updated_at = ? WHERE code = ?')
        .run(endsAt, nowIso(this.runtime), membership.roomCode);
      this.timer.scheduleRoom(membership.roomCode);
    }
    this.sse.broadcastAll();
  }

  leave(tokenHash: string, userId: string): void {
    const membership = this.requireMembership(tokenHash, userId);
    const { roomCode, seat } = membership;
    const room = this.runtime.store.room(roomCode);
    if (room === null) throw new HttpError('not_in_room', 404);

    if (room.status === 'waiting' || room.status === 'countdown') {
      this.runtime.store.transaction(() => {
        this.runtime.store.db.prepare('DELETE FROM room_seats WHERE room_code = ? AND seat = ? AND session_hash = ?')
          .run(roomCode, seat.seat, tokenHash);
        const remainingSeats = this.runtime.store.seats(roomCode);
        this.runtime.store.db.prepare('DELETE FROM room_seats WHERE room_code = ?').run(roomCode);
        const insertSeat = this.runtime.store.db.prepare(`
          INSERT INTO room_seats(room_code,seat,user_id,session_hash,display_name,ready,ready_next,controller,bot_since)
          VALUES(?,?,?,?,?,?,?,?,?)
        `);
        remainingSeats.forEach((remaining, index) => insertSeat.run(
          roomCode, index, remaining.userId, remaining.sessionHash, remaining.displayName,
          Number(remaining.ready), Number(remaining.readyNext), remaining.controller, remaining.botSince,
        ));
        if (remainingSeats.length === 0) {
          this.runtime.store.db.prepare("UPDATE rooms SET status = 'closed', countdown_ends_at = NULL, updated_at = ? WHERE code = ?")
            .run(nowIso(this.runtime), roomCode);
        } else {
          this.runtime.store.db.prepare("UPDATE rooms SET status = 'waiting', countdown_ends_at = NULL, updated_at = ? WHERE code = ?")
            .run(nowIso(this.runtime), roomCode);
        }
      });
      this.sse.closeSession(tokenHash);
      this.lobby.reconcile(roomCode);
      this.timer.scheduleRoom(roomCode);
      this.sse.broadcastAll();
      return;
    }

    if (room.status === 'results') {
      const game = this.runtime.store.gameForRoom(roomCode);
      if (seat.readyNext) {
        this.sse.closeSession(tokenHash);
        this.sse.broadcastAll();
        return;
      }
      if (game?.status !== 'finished') {
        this.runtime.store.db.prepare("UPDATE rooms SET status = 'closed', countdown_ends_at = NULL, turn_deadline_at = NULL, updated_at = ? WHERE code = ?")
          .run(nowIso(this.runtime), roomCode);
      } else {
        this.runtime.store.db.prepare('DELETE FROM room_seats WHERE room_code = ? AND seat = ? AND session_hash = ?')
          .run(roomCode, seat.seat, tokenHash);
      }
      this.sse.closeSession(tokenHash);
      this.sse.broadcastAll();
      return;
    }

    if (room.status === 'closed' || room.status === 'burned' || room.status === 'playing') {
      this.sse.closeSession(tokenHash);
      this.sse.broadcastAll();
      return;
    }
  }

  private requireMembership(tokenHash: string, userId: string): { roomCode: string; seat: RoomSeatRow } {
    const membership = getSeatForSession(this.runtime, tokenHash);
    if (membership === null || membership.seat.userId !== userId) throw new HttpError('not_in_room', 403);
    return membership;
  }
}
