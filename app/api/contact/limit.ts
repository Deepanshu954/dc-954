// Three messages an hour from one visitor.

import { createHmac } from 'node:crypto';

import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

export type Limiter = {
  /** Uses up one message. False when the visitor has none left this hour. */
  take(visitor: string): Promise<boolean>;
  /** For a message that never arrived: it shouldn't count. */
  giveBack(visitor: string): Promise<void>;
};

const MOST = 3;
const HOUR = 60 * 60 * 1000;

// Counts in this server's memory. Enough for one server, and for trying the site out.
export function createMemoryLimiter(clock: () => number = Date.now): Limiter {
  const visitors = new Map<string, { used: number; until: number }>();

  return {
    async take(visitor) {
      const now = clock();
      for (const [name, { until }] of visitors) if (until <= now) visitors.delete(name);

      const count = visitors.get(visitor) ?? { used: 0, until: now + HOUR };
      if (count.used >= MOST) return false;

      count.used += 1;
      visitors.set(visitor, count);
      return true;
    },

    async giveBack(visitor) {
      const count = visitors.get(visitor);
      if (count) count.used -= 1;
    },
  };
}

// Counts in Upstash, so every copy of the server shares one count.
function createSharedLimiter(url: string, token: string): Limiter {
  const limiter = new Ratelimit({
    redis: new Redis({ url, token }),
    limiter: Ratelimit.slidingWindow(MOST, '1 h'),
    prefix: 'contact',
  });

  // IP addresses are personal, so only a scrambled form of them is stored.
  const scramble = (visitor: string) => createHmac('sha256', token).update(visitor).digest('base64url');

  return {
    take: async (visitor) => (await limiter.limit(scramble(visitor))).success,
    giveBack: (visitor) => limiter.resetUsedTokens(scramble(visitor)),
  };
}

export function createLimiter(): Limiter {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

  const memory = createMemoryLimiter();
  if (!url || !token) return memory;

  const shared = createSharedLimiter(url, token);

  // If Upstash is down, a real message matters more than an exact count.
  return {
    take: (visitor) => shared.take(visitor).catch(() => memory.take(visitor)),
    giveBack: (visitor) => shared.giveBack(visitor).catch(() => memory.giveBack(visitor)),
  };
}
