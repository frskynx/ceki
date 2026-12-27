import { describe, expect, it } from '@jest/globals';

import { normalizeRoomCode } from './room-code';

describe('normalizeRoomCode', () => {
  it('trims and uppercases a valid room code', () => {
    expect(normalizeRoomCode(' 7k2p ')).toBe('7K2P');
  });

  it('rejects codes with the wrong length or unsupported characters', () => {
    expect(normalizeRoomCode('7K2')).toBeNull();
    expect(normalizeRoomCode('7K-2')).toBeNull();
    expect(normalizeRoomCode('٧K2P')).toBeNull();
  });
});
