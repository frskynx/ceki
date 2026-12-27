import { describe, expect, it } from '@jest/globals';

import { decodeRoomSnapshot, secondsRemaining } from './room-snapshot';

const snapshot = {
  phase: 'countdown',
  roomCode: '7K2P',
  viewerSeat: 0,
  seats: [{
    seat: 0,
    playerId: 'player-1',
    name: 'Ayu',
    ready: true,
    readyNext: false,
    connected: true,
    controller: 'human',
  }],
  countdownEndsAt: '2026-12-23T00:00:05.000Z',
  serverTime: '2026-12-23T00:00:00.000Z',
};

describe('room snapshot', () => {
  it('decodes only valid lobby fields from an SSE payload', () => {
    expect(decodeRoomSnapshot(snapshot)).toEqual(snapshot);
    expect(decodeRoomSnapshot({ ...snapshot, seats: [{ ...snapshot.seats[0], ready: 'yes' }] })).toBeNull();
  });

  it('calculates countdown from server time and local receive elapsed time', () => {
    const decoded = decodeRoomSnapshot(snapshot);
    expect(decoded).not.toBeNull();
    expect(secondsRemaining(decoded!, Date.parse('2026-12-23T00:00:00.000Z'), Date.parse('2026-12-23T00:00:01.100Z'))).toBe(4);
  });

  it('shows no countdown while paused and restarts from the server deadline', () => {
    const paused = decodeRoomSnapshot({ ...snapshot, phase: 'waiting', countdownEndsAt: null });
    expect(paused).not.toBeNull();
    expect(secondsRemaining(paused!, Date.parse('2026-12-23T00:00:00.000Z'))).toBe(0);

    const restarted = decodeRoomSnapshot({
      ...snapshot,
      countdownEndsAt: '2026-12-23T00:00:06.000Z',
      serverTime: '2026-12-23T00:00:01.000Z',
    });
    expect(restarted).not.toBeNull();
    const restartedAt = Date.parse('2026-12-23T00:00:01.000Z');
    expect(secondsRemaining(restarted!, restartedAt, restartedAt)).toBe(5);
  });
});
