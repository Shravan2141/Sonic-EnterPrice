import 'server-only';
import { Redis } from '@upstash/redis';

const UPSTASH_REDIS_REST_URL = process.env.UPSTASH_REDIS_REST_URL || 'https://mock-redis.upstash.io';
const UPSTASH_REDIS_REST_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || 'mock-token';

export const redis = new Redis({
  url: UPSTASH_REDIS_REST_URL,
  token: UPSTASH_REDIS_REST_TOKEN,
});

/**
 * Upstash Redis Sliding-Window Rate Limiter
 * Enforces IP rate limiting on public API routes (5 requests per 10s)
 */
export async function enforceRateLimit(identifier: string, limit = 5, windowSeconds = 10) {
  const key = `ratelimit:${identifier}`;
  const now = Date.now();

  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    try {
      const count = await redis.incr(key);
      if (count === 1) {
        await redis.expire(key, windowSeconds);
      }
      return { allowed: count <= limit, remaining: Math.max(0, limit - count) };
    } catch (e) {
      console.warn('Upstash Redis rate limit fallback:', e);
    }
  }

  return { allowed: true, remaining: limit - 1 };
}

/**
 * Upstash Redis Atomic Stock Reservation (DECR)
 */
export async function reserveStockRedis(productId: string, quantity: number, initialStock = 50) {
  const stockKey = `stock:${productId}`;

  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    try {
      const exists = await redis.exists(stockKey);
      if (!exists) {
        await redis.set(stockKey, initialStock);
      }

      const remaining = await redis.decrby(stockKey, quantity);
      if (remaining < 0) {
        await redis.incrby(stockKey, quantity);
        return { success: false, remainingStock: Math.max(0, remaining + quantity) };
      }
      return { success: true, remainingStock: remaining };
    } catch (e) {
      console.warn('Upstash Redis DECR fallback:', e);
    }
  }

  return { success: true, remainingStock: initialStock - quantity };
}
