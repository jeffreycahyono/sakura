import { Inject, Injectable } from '@nestjs/common';
import type {
  PushSubscriptionInput,
  PushSubscriptionStatusResponse,
  PushTestResponse,
  VapidPublicKeyResponse,
} from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';
import {
  PUSH_REPOSITORY,
  WEB_PUSH_SENDER,
  type PushRepository,
  type WebPushSender,
} from '../domain/push.ports';

@Injectable()
export class PushService {
  constructor(
    @Inject(PUSH_REPOSITORY) private readonly repo: PushRepository,
    @Inject(WEB_PUSH_SENDER) private readonly sender: WebPushSender,
  ) {}

  getVapidPublicKey(): VapidPublicKeyResponse {
    return {
      enabled: this.sender.isEnabled(),
      publicKey: this.sender.getPublicKey(),
    };
  }

  async getStatus(actor: ActorContext): Promise<PushSubscriptionStatusResponse> {
    const count = await this.repo.countActiveForUser(actor);
    return {
      subscribed: count > 0,
      count,
    };
  }

  async subscribe(
    actor: ActorContext,
    input: PushSubscriptionInput,
    userAgent: string | null,
  ): Promise<PushSubscriptionStatusResponse> {
    await this.repo.upsert(actor, input, userAgent);
    return this.getStatus(actor);
  }

  async unsubscribe(
    actor: ActorContext,
    endpoint: string,
  ): Promise<PushSubscriptionStatusResponse> {
    await this.repo.removeByEndpoint(actor, endpoint);
    return this.getStatus(actor);
  }

  async sendTestNotification(actor: ActorContext): Promise<PushTestResponse> {
    if (!this.sender.isEnabled()) {
      return { sent: 0, failed: 0 };
    }

    const subscriptions = await this.repo.listActiveForUser(actor);
    let sent = 0;
    let failed = 0;

    for (const sub of subscriptions) {
      const res = await this.sender.sendNotification(sub, {
        title: 'Notifikasi Sakamoto Aktif!',
        body: 'Pengingat jadwal belajar dan info rapor anak akan muncul di sini.',
        url: '/notifications',
        tag: 'sakura-test',
      });
      if (res.ok) {
        sent += 1;
      } else {
        failed += 1;
        if (res.gone) {
          await this.repo.deactivateByEndpoint(actor, sub.endpoint);
        }
      }
    }

    return { sent, failed };
  }
}
