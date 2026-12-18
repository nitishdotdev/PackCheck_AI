import { tooManyRequests } from '../errors.js';

type WindowBucket = {
  count: number;
  resetAt: number;
};

/**
 * Fixed-window request limiter keyed by an arbitrary string (usually the
 * authenticated user id). Counts every attempt, not only failures, because the
 * costly work (uploads, provider calls) happens on success too.
 */
export class RequestRateLimiter {
  private readonly buckets = new Map<string, WindowBucket>();

  constructor(
    private readonly maxRequests: number,
    private readonly windowMs: number,
    private readonly now: () => number = Date.now,
  ) {}

  consume(key: string): void {
    const now = this.now();
    this.prune(now);
    const bucket = this.buckets.get(key);
    if (!bucket || now >= bucket.resetAt) {
      this.buckets.set(key, { count: 1, resetAt: now + this.windowMs });
      return;
    }
    if (bucket.count >= this.maxRequests) {
      const retrySeconds = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
      throw tooManyRequests(`Too many requests. Try again in ${retrySeconds} seconds.`);
    }
    bucket.count += 1;
  }

  private prune(now: number): void {
    for (const [key, bucket] of this.buckets) {
      if (now >= bucket.resetAt) {
        this.buckets.delete(key);
      }
    }
  }
}
