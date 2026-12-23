import { buildView, reduceGame } from '@ceki/engine';
import type { ServerView } from '@ceki/shared';
import type { Runtime } from './runtime.js';
import { isConnected } from './runtime.js';
import type { RoomRow } from './store.js';


function publicPhase(room: RoomRow, game: ReturnType<Runtime['store']['gameForRoom']>): ServerView['phase'] {
  if (room.status === 'burned') return 'burned';
  if (room.status === 'waiting') return 'waiting';
  if (room.status === 'countdown') return 'countdown';
  if (room.status === 'results' || room.status === 'closed') return 'results';
  if (game?.record.events.length) {
    const replay = reduceGame(game.record);
    if (replay.ok && replay.value.currentMatch?.status === 'ended') return 'results';
  }
  return 'playing';
}

export function buildServerView(runtime: Runtime, tokenHash: string): ServerView {
  const membership = runtime.store.db.prepare(`
    SELECT rs.room_code FROM room_seats rs JOIN rooms r ON r.code = rs.room_code
    WHERE rs.session_hash = ?
    ORDER BY CASE WHEN r.status IN ('waiting','countdown','playing','results') THEN 0 ELSE 1 END, r.updated_at DESC
    LIMIT 1
  `).get(tokenHash);
  if (membership === undefined || typeof membership.room_code !== 'string') {
    return {
      phase: 'idle', roomCode: null, viewerSeat: null, seats: [], countdownEndsAt: null,
      turnDeadlineAt: null, serverTime: new Date(runtime.clock.now()).toISOString(), game: null,
    };
  }

  const roomCode = membership.room_code;
  const room = runtime.store.room(roomCode);
  const seatRows = runtime.store.seats(roomCode);
  const viewerSeatRow = seatRows.find((seat) => seat.sessionHash === tokenHash);
  if (room === null || viewerSeatRow === undefined) {
    return {
      phase: 'idle', roomCode: null, viewerSeat: null, seats: [], countdownEndsAt: null,
      turnDeadlineAt: null, serverTime: new Date(runtime.clock.now()).toISOString(), game: null,
    };
  }

  const storedGame = runtime.store.gameForRoom(roomCode);
  let gameView: ReturnType<typeof buildView> | null = null;
  let turnDeadlineAt: string | null = null;
  let state = null;
  if (storedGame !== null && storedGame.record.events.length > 0) {
    const replay = reduceGame(storedGame.record);
    if (!replay.ok) throw new Error(`Game event replay failed: ${replay.error}`);
    state = replay.value;
    gameView = buildView({ state, viewerSeat: viewerSeatRow.seat });
    const match = state.currentMatch;
    if (room.status === 'playing' && state.status === 'active' && match?.status === 'running') {
      const currentSeat = seatRows.find((seat) => seat.seat === match.turn.seat);
      if (currentSeat?.controller !== 'bot') turnDeadlineAt = room.turnDeadlineAt;
    }
  }

  const view: ServerView = {
    phase: publicPhase(room, storedGame),
    roomCode,
    viewerSeat: viewerSeatRow.seat,
    seats: seatRows.map((seat) => ({
      seat: seat.seat,
      playerId: seat.userId,
      name: seat.displayName,
      ready: seat.ready,
      readyNext: seat.readyNext,
      connected: isConnected(runtime, seat.sessionHash),
      controller: seat.controller,
    })),
    countdownEndsAt: room.status === 'countdown' || (room.status === 'results' && room.countdownEndsAt !== null)
      ? room.countdownEndsAt
      : null,
    turnDeadlineAt,
    serverTime: new Date(runtime.clock.now()).toISOString(),
    game: gameView,
  };

  if (viewerSeatRow.controller === 'bot' && view.phase === 'playing') {
    const key = `${roomCode}:${tokenHash}`;
    let challenge = runtime.takeoverCodes.get(key);
    if (challenge === undefined) {
      challenge = runtime.takeoverCodeFactory();
      runtime.takeoverCodes.set(key, challenge);
    }
    view.takeoverChallenge = challenge;
  }
  return view;
}
