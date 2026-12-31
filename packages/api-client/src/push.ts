import {
  pushSubscriptionStatusResponseSchema,
  pushTestResponseSchema,
  vapidPublicKeyResponseSchema,
  type PushSubscriptionDeleteInput,
  type PushSubscriptionInput,
  type PushSubscriptionStatusResponse,
  type PushTestResponse,
  type VapidPublicKeyResponse,
} from '@sakura/shared';
import type { z } from 'zod';
import type { RequestOptions } from './http.js';

type RequestFn = <T>(
  path: string,
  options: RequestOptions,
  schema?: z.ZodType<T, z.ZodTypeDef, unknown>,
) => Promise<T>;

export function createPushApiModule(request: RequestFn) {
  return {
    push: {
      getVapidPublicKey: (): Promise<VapidPublicKeyResponse> =>
        request('/api/v1/push/vapid-public-key', { method: 'GET' }, vapidPublicKeyResponseSchema),
      getStatus: (): Promise<PushSubscriptionStatusResponse> =>
        request(
          '/api/v1/push/subscriptions/status',
          { method: 'GET' },
          pushSubscriptionStatusResponseSchema,
        ),
      subscribe: (input: PushSubscriptionInput): Promise<PushSubscriptionStatusResponse> =>
        request(
          '/api/v1/push/subscriptions',
          { method: 'POST', body: input },
          pushSubscriptionStatusResponseSchema,
        ),
      unsubscribe: (input: PushSubscriptionDeleteInput): Promise<PushSubscriptionStatusResponse> =>
        request(
          '/api/v1/push/subscriptions',
          { method: 'DELETE', body: input },
          pushSubscriptionStatusResponseSchema,
        ),
      sendTest: (): Promise<PushTestResponse> =>
        request('/api/v1/push/test', { method: 'POST' }, pushTestResponseSchema),
    },
  };
}
