export interface ScheduledTask {
  cancel(): void;
}

export interface Clock {
  now(): number;
  schedule(callback: () => void, delayMs: number): ScheduledTask;
  repeat(callback: () => void, intervalMs: number): ScheduledTask;
}

export const systemClock: Clock = {
  now: () => Date.now(),
  schedule: (callback, delayMs) => {
    const timer = setTimeout(callback, delayMs);
    return { cancel: () => clearTimeout(timer) };
  },
  repeat: (callback, intervalMs) => {
    const timer = setInterval(callback, intervalMs);
    return { cancel: () => clearInterval(timer) };
  },
};
