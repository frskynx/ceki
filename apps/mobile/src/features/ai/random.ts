import type { RandomIndex } from '@ceki/engine';
import * as Crypto from 'expo-crypto';

export function createSecureRandomIndex(): RandomIndex {
  return (maxExclusive: number): number => {
    if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
      throw new RangeError('Random range must be a positive integer.');
    }
    if (maxExclusive > 0x10000) {
      throw new RangeError('Random range is too large.');
    }
    const limit = Math.floor(0x10000 / maxExclusive) * maxExclusive;
    const bytes = new Uint8Array(2);
    for (;;) {
      Crypto.getRandomValues(bytes);
      const value = (bytes[0]! << 8) | bytes[1]!;
      if (value < limit) return value % maxExclusive;
    }
  };
}
