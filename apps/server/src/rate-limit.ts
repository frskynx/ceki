export class RateLimiter {
  private readonly windows = new Map<string, { count: number; resetAt: number }>();

  consume(key: string, limit: number, windowMs: number, now: number): boolean {
    const current = this.windows.get(key);
    if (current === undefined || current.resetAt <= now) {
      this.windows.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }
    if (current.count >= limit) return false;
    current.count += 1;
    if (this.windows.size > 4096) {
      for (const [entry, window] of this.windows) {
        if (window.resetAt <= now) this.windows.delete(entry);
      }
    }
    return true;
  }
}
