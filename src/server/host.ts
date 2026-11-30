import { randomBytes, timingSafeEqual } from 'node:crypto';

export function createHostKey(): string {
  return randomBytes(16).toString('hex');
}

export class HostAuthority {
  private hostSessionId: string | null = null;

  constructor(private readonly key: string) {
    if (!/^[0-9a-f]{32}$/i.test(key)) throw new RangeError('Host key must contain 128 bits of hex data.');
  }

  claim(sessionId: string, candidate: unknown): boolean {
    if (typeof candidate !== 'string' || !/^[0-9a-f]{32}$/i.test(candidate)) return false;
    const supplied = Buffer.from(candidate, 'hex');
    const expected = Buffer.from(this.key, 'hex');
    if (!timingSafeEqual(supplied, expected)) return false;
    this.hostSessionId = sessionId;
    return true;
  }

  isHost(sessionId: string): boolean {
    return this.hostSessionId === sessionId;
  }

  get sessionId(): string | null {
    return this.hostSessionId;
  }
}
