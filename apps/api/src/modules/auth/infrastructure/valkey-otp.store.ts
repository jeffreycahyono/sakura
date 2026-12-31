import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';
import type { OtpStore } from '../domain/auth.repositories';

const OTP_KEY = (phone: string) => `sakura:auth:otp:${phone}`;
const COOLDOWN_KEY = (phone: string) => `sakura:auth:otp_cd:${phone}`;
const ATTEMPTS_KEY = (phone: string) => `sakura:auth:otp_att:${phone}`;
const RATE_LIMIT_KEY = (key: string) => `sakura:auth:rl:${key}`;
const MAGIC_TOKEN_KEY = (tokenHash: string) => `sakura:auth:magic:${tokenHash}`;
const MAGIC_COOLDOWN_KEY = (phone: string) => `sakura:auth:magic_cd:${phone}`;

@Injectable()
export class ValkeyOtpStore implements OtpStore, OnModuleDestroy {
  private readonly redis: Redis;

  constructor() {
    const valkeyUrl = process.env.VALKEY_URL ?? 'redis://localhost:6379';
    this.redis = new Redis(valkeyUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 2,
    });
  }

  private async ensureConnected(): Promise<void> {
    if (this.redis.status === 'wait') {
      await this.redis.connect();
    }
  }

  async setOtp(phone: string, hashedCode: string, ttlSeconds: number): Promise<void> {
    await this.ensureConnected();
    await this.redis.set(OTP_KEY(phone), hashedCode, 'EX', ttlSeconds);
  }

  async getOtp(phone: string): Promise<string | null> {
    await this.ensureConnected();
    return this.redis.get(OTP_KEY(phone));
  }

  async deleteOtp(phone: string): Promise<void> {
    await this.ensureConnected();
    await this.redis.del(OTP_KEY(phone));
  }

  async acquireCooldown(phone: string, cooldownSeconds: number): Promise<boolean> {
    await this.ensureConnected();
    const res = await this.redis.set(COOLDOWN_KEY(phone), '1', 'EX', cooldownSeconds, 'NX');
    return res === 'OK';
  }

  async incrementAttempts(phone: string, ttlSeconds: number): Promise<number> {
    await this.ensureConnected();
    const key = ATTEMPTS_KEY(phone);
    const count = await this.redis.incr(key);
    if (count === 1) {
      await this.redis.expire(key, ttlSeconds);
    }
    return count;
  }

  async resetAttempts(phone: string): Promise<void> {
    await this.ensureConnected();
    await this.redis.del(ATTEMPTS_KEY(phone));
  }

  async checkRateLimit(key: string, maxRequests: number, windowSeconds: number): Promise<boolean> {
    await this.ensureConnected();
    const rlKey = RATE_LIMIT_KEY(key);
    const count = await this.redis.incr(rlKey);
    if (count === 1) {
      await this.redis.expire(rlKey, windowSeconds);
    }
    return count <= maxRequests;
  }

  async setMagicToken(tokenHash: string, userId: string, ttlSeconds: number): Promise<void> {
    await this.ensureConnected();
    await this.redis.set(MAGIC_TOKEN_KEY(tokenHash), userId, 'EX', ttlSeconds);
  }

  async consumeMagicToken(tokenHash: string): Promise<string | null> {
    await this.ensureConnected();
    return this.redis.getdel(MAGIC_TOKEN_KEY(tokenHash));
  }

  async acquireMagicCooldown(phone: string, cooldownSeconds: number): Promise<boolean> {
    await this.ensureConnected();
    const res = await this.redis.set(MAGIC_COOLDOWN_KEY(phone), '1', 'EX', cooldownSeconds, 'NX');
    return res === 'OK';
  }

  async onModuleDestroy(): Promise<void> {
    if (this.redis.status === 'ready' || this.redis.status === 'connecting') {
      await this.redis.quit();
    } else {
      this.redis.disconnect();
    }
  }
}
