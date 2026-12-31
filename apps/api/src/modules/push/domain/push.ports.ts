import type { PushSubscriptionInput } from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';

export interface StoredPushSubscription {
  id: string;
  userId: string;
  branchId: string | null;
  endpoint: string;
  p256dh: string;
  auth: string;
}

export interface PushNotificationPayload {
  title: string;
  body: string;
  url?: string;
  tag?: string;
}

export type SendPushResult = { ok: true } | { ok: false; gone: boolean; error?: string };

export const PUSH_REPOSITORY = Symbol('PUSH_REPOSITORY');
export const WEB_PUSH_SENDER = Symbol('WEB_PUSH_SENDER');

export interface PushRepository {
  upsert(actor: ActorContext, input: PushSubscriptionInput, userAgent: string | null): Promise<void>;
  removeByEndpoint(actor: ActorContext, endpoint: string): Promise<void>;
  deactivateByEndpoint(actor: ActorContext, endpoint: string): Promise<void>;
  listActiveForUser(actor: ActorContext): Promise<StoredPushSubscription[]>;
  countActiveForUser(actor: ActorContext): Promise<number>;
}

export interface WebPushSender {
  isEnabled(): boolean;
  getPublicKey(): string | null;
  sendNotification(
    subscription: StoredPushSubscription,
    payload: PushNotificationPayload,
  ): Promise<SendPushResult>;
}
