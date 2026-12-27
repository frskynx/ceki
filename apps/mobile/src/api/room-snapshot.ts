import type { RoomSeatView, ServerView } from '@ceki/shared';

export type RoomSnapshot = Pick<
  ServerView,
  'phase' | 'roomCode' | 'viewerSeat' | 'seats' | 'countdownEndsAt' | 'serverTime'
>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isPhase(value: unknown): value is ServerView['phase'] {
  return value === 'idle' || value === 'waiting' || value === 'countdown' ||
    value === 'playing' || value === 'results' || value === 'burned';
}

function isRoomSeat(value: unknown): value is RoomSeatView {
  return isRecord(value) && Number.isInteger(value.seat) && typeof value.playerId === 'string' &&
    typeof value.name === 'string' && typeof value.ready === 'boolean' &&
    typeof value.readyNext === 'boolean' && typeof value.connected === 'boolean' &&
    (value.controller === 'human' || value.controller === 'bot');
}

export function decodeRoomSnapshot(value: unknown): RoomSnapshot | null {
  if (!isRecord(value) || !isPhase(value.phase) ||
    !(value.roomCode === null || typeof value.roomCode === 'string') ||
    !(value.viewerSeat === null || (typeof value.viewerSeat === 'number' && Number.isInteger(value.viewerSeat))) ||
    !Array.isArray(value.seats) || !value.seats.every(isRoomSeat) ||
    !(value.countdownEndsAt === null || typeof value.countdownEndsAt === 'string') ||
    typeof value.serverTime !== 'string') return null;

  return {
    phase: value.phase,
    roomCode: value.roomCode,
    viewerSeat: value.viewerSeat,
    seats: value.seats,
    countdownEndsAt: value.countdownEndsAt,
    serverTime: value.serverTime,
  };
}

export function secondsRemaining(snapshot: RoomSnapshot, receivedAtMs: number, nowMs = Date.now()): number {
  if (snapshot.phase !== 'countdown' || snapshot.countdownEndsAt === null) return 0;
  const serverTimeMs = Date.parse(snapshot.serverTime);
  const countdownEndsAtMs = Date.parse(snapshot.countdownEndsAt);
  if (!Number.isFinite(serverTimeMs) || !Number.isFinite(countdownEndsAtMs)) return 0;

  const remainingMs = countdownEndsAtMs - serverTimeMs - Math.max(0, nowMs - receivedAtMs);
  return Math.max(0, Math.ceil(remainingMs / 1000));
}
