import 'server-only';
import { Redis } from '@upstash/redis';

// Upstash Redis connection setup
const UPSTASH_REDIS_REST_URL = process.env.UPSTASH_REDIS_REST_URL || 'https://mock-redis.upstash.io';
const UPSTASH_REDIS_REST_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || 'mock-token';

export const redis = new Redis({
  url: UPSTASH_REDIS_REST_URL,
  token: UPSTASH_REDIS_REST_TOKEN,
});

// Fallback sliding-window rate limiter memory map for development/testing
const RATE_LIMIT_CACHE = new Map<string, { count: number; expiresAt: number }>();
const ATOMIC_STOCK_LOCKS = new Map<string, number>();

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetInSeconds: number;
}

/**
 * Sliding-window rate limiter for sensitive API endpoints (e.g. checkout, coupon validation)
 */
export async function rateLimitGuard(
  identifier: string,
  limit = 5,
  windowSeconds = 60
): Promise<RateLimitResult> {
  const key = `ratelimit:${identifier}`;
  const now = Date.now();

  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    try {
      const requests = await redis.incr(key);
      if (requests === 1) {
        await redis.expire(key, windowSeconds);
      }
      const ttl = await redis.ttl(key);
      return {
        allowed: requests <= limit,
        limit,
        remaining: Math.max(0, limit - requests),
        resetInSeconds: ttl > 0 ? ttl : windowSeconds,
      };
    } catch (e) {
      console.warn('Upstash Redis rate limit fallback to memory sliding window:', e);
    }
  }

  // Memory sliding window fallback
  const record = RATE_LIMIT_CACHE.get(key);
  if (!record || record.expiresAt < now) {
    RATE_LIMIT_CACHE.set(key, { count: 1, expiresAt: now + windowSeconds * 1000 });
    return { allowed: true, limit, remaining: limit - 1, resetInSeconds: windowSeconds };
  }

  record.count += 1;
  const remainingTime = Math.ceil((record.expiresAt - now) / 1000);

  if (record.count > limit) {
    return { allowed: false, limit, remaining: 0, resetInSeconds: remainingTime };
  }

  return { allowed: true, limit, remaining: limit - record.count, resetInSeconds: remainingTime };
}

export interface ReserveStockResult {
  success: boolean;
  remainingStock: number;
  message?: string;
  reservationToken?: string;
}

/**
 * Atomic inventory stock reservation using Redis DECR command
 * Prevents race conditions during high concurrency sales events
 */
export async function reserveStockAtomic(
  productId: string,
  requestedQuantity: number,
  initialStock = 50
): Promise<ReserveStockResult> {
  const stockKey = `stock:${productId}`;

  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    try {
      // Check if stock key exists, if not set it
      const exists = await redis.exists(stockKey);
      if (!exists) {
        await redis.set(stockKey, initialStock);
      }

      // Execute atomic DECRBY command
      const remaining = await redis.decrby(stockKey, requestedQuantity);

      if (remaining < 0) {
        // Rollback reservation if insufficient stock
        await redis.incrby(stockKey, requestedQuantity);
        return {
          success: false,
          remainingStock: Math.max(0, remaining + requestedQuantity),
          message: 'Insufficient stock available.',
        };
      }

      return {
        success: true,
        remainingStock: remaining,
        reservationToken: `res_${productId}_${Date.now()}`,
      };
    } catch (e) {
      console.warn('Upstash Redis atomic DECR fallback to memory reservation:', e);
    }
  }

  // Fallback atomic lock simulation
  const currentStock = ATOMIC_STOCK_LOCKS.has(stockKey)
    ? ATOMIC_STOCK_LOCKS.get(stockKey)!
    : initialStock;

  if (currentStock < requestedQuantity) {
    return {
      success: false,
      remainingStock: currentStock,
      message: 'Insufficient stock available.',
    };
  }

  const newStock = currentStock - requestedQuantity;
  ATOMIC_STOCK_LOCKS.set(stockKey, newStock);

  return {
    success: true,
    remainingStock: newStock,
    reservationToken: `res_mem_${productId}_${Date.now()}`,
  };
}
