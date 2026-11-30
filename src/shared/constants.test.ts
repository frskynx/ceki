import { describe, expect, it } from 'vitest';
import {
  APP_NAME,
  BODY_LIMIT_BYTES,
  COMBO_POINTS,
  DEFAULT_RULES,
  DEFAULT_PORT,
  EXPLOSION_PENALTY,
  FINISHER_POINTS,
  HAND_LIMIT,
  LOBBY_DISCONNECT_MS,
  MAX_PLAYERS,
  MIN_PLAYERS,
  NAME_MAX,
  SESSION_COOKIE,
  SESSION_MAX_AGE_DAYS,
  SSE_HEARTBEAT_MS,
  TARGET_SCORE,
  TRAP_POINTS,
  UNMATCHED_POINTS,
} from './constants.js';

describe('M0 constants scaffold', () => {
  it('exposes a rules object built from the shared rule constants', () => {
    expect(DEFAULT_RULES).toEqual({
      targetScore: TARGET_SCORE,
      minPlayers: MIN_PLAYERS,
      maxPlayers: MAX_PLAYERS,
      handLimit: HAND_LIMIT,
      comboPoints: COMBO_POINTS,
      finisherPoints: FINISHER_POINTS,
      unmatchedPoints: UNMATCHED_POINTS,
      trapPoints: TRAP_POINTS,
      explosionPenalty: EXPLOSION_PENALTY,
    });
  });

  it('defines the complete server and identity constants', () => {
    expect(APP_NAME).toBe('Ceki');
    const serverConstants = [NAME_MAX, LOBBY_DISCONNECT_MS, SSE_HEARTBEAT_MS, SESSION_MAX_AGE_DAYS, DEFAULT_PORT, BODY_LIMIT_BYTES];
    expect(serverConstants.every((value) => Number.isSafeInteger(value) && value > 0)).toBe(true);
    expect(SESSION_COOKIE).toBe('ceki_sid');
  });
});
