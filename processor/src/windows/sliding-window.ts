interface TimestampedEntry<T> {
  timestamp: number;
  data: T;
}

/**
 * Generic sliding window data structure that maintains entries
 * within a configurable time window.
 */
export class SlidingWindow<T = void> {
  private entries: TimestampedEntry<T>[] = [];

  constructor(private windowMs: number) {}

  add(data: T, timestamp: number = Date.now()): void {
    this.entries.push({ timestamp, data });
    this.evict(timestamp);
  }

  count(now: number = Date.now()): number {
    this.evict(now);
    return this.entries.length;
  }

  rate(now: number = Date.now()): number {
    const count = this.count(now);
    return (count / this.windowMs) * 60_000; // per minute
  }

  getEntries(now: number = Date.now()): T[] {
    this.evict(now);
    return this.entries.map(e => e.data);
  }

  clear(): void {
    this.entries = [];
  }

  private evict(now: number): void {
    const cutoff = now - this.windowMs;
    // Binary search for first entry >= cutoff would be optimal,
    // but for typical sizes linear scan is fine
    let i = 0;
    while (i < this.entries.length && this.entries[i].timestamp < cutoff) {
      i++;
    }
    if (i > 0) {
      this.entries.splice(0, i);
    }
  }
}

/**
 * Keyed sliding windows: maintains a separate window per key.
 */
export class KeyedSlidingWindows<T = void> {
  private windows = new Map<string, SlidingWindow<T>>();

  constructor(private windowMs: number) {}

  add(key: string, data: T, timestamp: number = Date.now()): void {
    let window = this.windows.get(key);
    if (!window) {
      window = new SlidingWindow<T>(this.windowMs);
      this.windows.set(key, window);
    }
    window.add(data, timestamp);
  }

  count(key: string, now: number = Date.now()): number {
    return this.windows.get(key)?.count(now) ?? 0;
  }

  rate(key: string, now: number = Date.now()): number {
    return this.windows.get(key)?.rate(now) ?? 0;
  }

  allRates(now: number = Date.now()): Map<string, { count: number; rate: number }> {
    const result = new Map<string, { count: number; rate: number }>();
    for (const [key, window] of this.windows) {
      const count = window.count(now);
      if (count > 0) {
        result.set(key, { count, rate: window.rate(now) });
      }
    }
    return result;
  }

  clear(): void {
    this.windows.clear();
  }
}
