import { Injectable, Logger, type OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';
import type { WaRateLimiter } from '../domain/whatsapp.ports';

const DEFAULT_MAX_PER_MINUTE = 20;

@Injectable()
export class ValkeyWaRateLimiter implements WaRateLimiter, OnModuleDestroy {
  private readonly logger = new Logger(ValkeyWaRateLimiter.name);
  private redis: Redis | null = null;
  private redisFailed = false;
  private readonly memoryBuckets = new Map<string, { count: number; expiresAt: number }>();

  private getRedis(): Redis | null {
    if (this.redisFailed || process.env.NODE_ENV === 'test') return null;
    if (this.redis) return this.redis;
    const url = process.env.VALKEY_URL?.trim();
    if (!url) return null;

    const client = new Redis(url, { lazyConnect: true, maxRetriesPerRequest: 1 });
    client.on('error', (err) => {
      this.logger.warn(`Valkey WA rate-limiter error (falling back to memory): ${err.message}`);
      this.redisFailed = true;
    });
    this.redis = client;
    return client;
  }

  async consume(sessionName: string, maxPerMinute = DEFAULT_MAX_PER_MINUTE): Promise<boolean> {
    const bucketKey = `wa:rl:${sessionName}:${Math.floor(Date.now() / 60_000)}`;
    const client = this.getRedis();
    if (client) {
      try {
        if (client.status === 'wait') {
          await client.connect();
        }
        const count = await client.incr(bucketKey);
        if (count === 1) {
          await client.expire(bucketKey, 65);
        }
        return count <= maxPerMinute;
      } catch {
        this.redisFailed = true;
      }
    }

    const now = Date.now();
    const existing = this.memoryBuckets.get(bucketKey);
    if (!existing || existing.expiresAt <= now) {
      this.memoryBuckets.set(bucketKey, { count: 1, expiresAt: now + 65_000 });
      return true;
    }
    existing.count += 1;
    return existing.count <= maxPerMinute;
  }

  onModuleDestroy(): void {
    if (this.redis) {
      this.redis.disconnect();
      this.redis = null;
    }
  }
}
