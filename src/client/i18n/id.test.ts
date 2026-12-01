import { describe, expect, it } from 'vitest';
import { messageForErrorCode } from './id.js';

describe('messageForErrorCode', () => {
  it('maps known API errors to Indonesian UI text', () => {
    expect(messageForErrorCode('invalid_name')).toContain('Nama');
    expect(messageForErrorCode('not_all_ready')).toContain('Semua pemain');
    expect(messageForErrorCode('invalid_combo')).toContain('kombinasi');
    expect(messageForErrorCode('lock_violated')).toContain('penguncian');
    expect(messageForErrorCode('reel_needs_seri')).toContain('Seri');
    expect(messageForErrorCode('not_your_turn')).toContain('pemain lain');
    expect(messageForErrorCode('seat_not_released')).toContain('dilepas');
  });

  it('uses a safe fallback for unknown codes', () => {
    expect(messageForErrorCode('future_error')).toBe('Tindakan belum berhasil. Coba lagi.');
  });
});
