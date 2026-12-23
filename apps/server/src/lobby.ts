import { DEFAULT_RULES } from '@ceki/engine';
import type { Runtime } from './runtime.js';
import { isConnected, nowIso } from './runtime.js';
import { SseManager } from './sse.js';
import { TimerService } from './timer.js';

export class LobbyService {
  private readonly runtime: Runtime;
  private readonly sse: SseManager;
  private readonly timer: TimerService;

  constructor(runtime: Runtime, sse: SseManager, timer: TimerService) {
    this.runtime = runtime;
    this.sse = sse;
    this.timer = timer;
  }

  reconcile(roomCode: string): void {
    const room = this.runtime.store.room(roomCode);
    if (room === null || (room.status !== 'waiting' && room.status !== 'countdown')) return;
    const seats = this.runtime.store.seats(roomCode);
    const readyAndConnected = seats.length >= DEFAULT_RULES.minPlayers &&
      seats.length <= DEFAULT_RULES.maxPlayers &&
      seats.every((seat) => seat.ready && isConnected(this.runtime, seat.sessionHash));
    const now = nowIso(this.runtime);

    if (readyAndConnected && room.status === 'waiting') {
      const end = new Date(this.runtime.clock.now() + DEFAULT_RULES.lobbyCountdownMs).toISOString();
      this.runtime.store.db.prepare(`
        UPDATE rooms SET status = 'countdown', countdown_ends_at = ?, updated_at = ? WHERE code = ?
      `).run(end, now, roomCode);
      this.sse.broadcastAll();
      this.timer.scheduleRoom(roomCode);
      return;
    }
    if (!readyAndConnected && room.status === 'countdown') {
      this.runtime.store.db.prepare(`
        UPDATE rooms SET status = 'waiting', countdown_ends_at = NULL, updated_at = ? WHERE code = ?
      `).run(now, roomCode);
      this.sse.broadcastAll();
      this.timer.scheduleRoom(roomCode);
    }
  }
}
