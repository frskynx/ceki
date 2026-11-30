import { describe, expect, it } from 'vitest';
import { createHostKey, HostAuthority } from './host.js';

describe('HostAuthority', () => {
  it('uses a 128-bit key and lets the latest valid claimant replace the host', () => {
    const key = createHostKey();
    const host = new HostAuthority(key);

    expect(key).toMatch(/^[0-9a-f]{32}$/);
    expect(host.claim('session-a', 'wrong-key')).toBe(false);
    expect(host.isHost('session-a')).toBe(false);
    expect(host.claim('session-a', key)).toBe(true);
    expect(host.isHost('session-a')).toBe(true);
    expect(host.claim('session-b', key)).toBe(true);
    expect(host.isHost('session-a')).toBe(false);
    expect(host.isHost('session-b')).toBe(true);
  });
});
