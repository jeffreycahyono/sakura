import { Injectable, Logger } from '@nestjs/common';
import * as webpush from 'web-push';
import type {
  PushNotificationPayload,
  SendPushResult,
  StoredPushSubscription,
  WebPushSender,
} from '../domain/push.ports';

@Injectable()
export class VapidWebPushSender implements WebPushSender {
  private readonly logger = new Logger(VapidWebPushSender.name);
  private readonly publicKey: string | null;
  private readonly enabled: boolean;

  constructor() {
    const publicKey = process.env.VAPID_PUBLIC_KEY?.trim() || null;
    const privateKey = process.env.VAPID_PRIVATE_KEY?.trim() || null;
    const subject = process.env.VAPID_SUBJECT?.trim() || 'mailto:admin@sakuracenter.id';

    if (publicKey && privateKey) {
      webpush.setVapidDetails(subject, publicKey, privateKey);
      this.publicKey = publicKey;
      this.enabled = true;
    } else {
      this.publicKey = null;
      this.enabled = false;
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  getPublicKey(): string | null {
    return this.publicKey;
  }

  async sendNotification(
    subscription: StoredPushSubscription,
    payload: PushNotificationPayload,
  ): Promise<SendPushResult> {
    if (!this.enabled) {
      return { ok: false, gone: false, error: 'VAPID_NOT_CONFIGURED' };
    }

    try {
      await webpush.sendNotification(
        {
          endpoint: subscription.endpoint,
          keys: {
            p256dh: subscription.p256dh,
            auth: subscription.auth,
          },
        },
        JSON.stringify(payload),
      );
      return { ok: true };
    } catch (err) {
      const statusCode =
        err && typeof err === 'object' && 'statusCode' in err
          ? Number((err as { statusCode?: unknown }).statusCode)
          : 0;
      const gone = statusCode === 404 || statusCode === 410;
      if (!gone) {
        this.logger.warn(
          `Web push failed (status=${statusCode || 'unknown'}): ${err instanceof Error ? err.message : 'unknown'}`,
        );
      }
      return { ok: false, gone, error: err instanceof Error ? err.message : 'PUSH_FAILED' };
    }
  }
}
