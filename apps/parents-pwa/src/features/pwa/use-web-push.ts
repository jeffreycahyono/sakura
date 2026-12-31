import { useCallback, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { sakuraApi } from '../../lib/api';
import { urlBase64ToUint8Array } from '../../lib/parent-view-models';
import { queryKeys } from '../../lib/query-keys';

export type WebPushUiState =
  | 'unsupported'
  | 'ios_needs_install'
  | 'server_disabled'
  | 'denied'
  | 'enabled'
  | 'ready';

function checkIosNonStandalone(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent);
  if (!isIos) return false;
  const isStandalone =
    (typeof window.matchMedia === 'function' &&
      window.matchMedia('(display-mode: standalone)').matches) ||
    Boolean((navigator as { standalone?: boolean }).standalone);
  return !isStandalone;
}

export function useWebPush(enabledQuery = true) {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);

  const supported =
    typeof window !== 'undefined' &&
    'Notification' in window &&
    'serviceWorker' in navigator &&
    'PushManager' in window;

  const vapidQuery = useQuery({
    queryKey: queryKeys.push.vapid,
    queryFn: () => sakuraApi.push.getVapidPublicKey(),
    enabled: enabledQuery && supported,
    staleTime: 300_000,
  });

  const statusQuery = useQuery({
    queryKey: queryKeys.push.status,
    queryFn: () => sakuraApi.push.getStatus(),
    enabled: enabledQuery && supported,
  });

  const permission = supported ? Notification.permission : 'default';

  let uiState: WebPushUiState = 'ready';
  if (!supported) {
    uiState = checkIosNonStandalone() ? 'ios_needs_install' : 'unsupported';
  } else if (checkIosNonStandalone()) {
    uiState = 'ios_needs_install';
  } else if (vapidQuery.data && !vapidQuery.data.enabled) {
    uiState = 'server_disabled';
  } else if (permission === 'denied') {
    uiState = 'denied';
  } else if (statusQuery.data?.subscribed && permission === 'granted') {
    uiState = 'enabled';
  }

  const enableNotifications = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    if (!supported || !vapidQuery.data?.publicKey) {
      return { ok: false, error: 'Layanan notifikasi belum tersedia di perangkat ini.' };
    }
    setBusy(true);
    try {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') {
        return { ok: false, error: 'Izin notifikasi belum diberikan.' };
      }

      const existingReg = await navigator.serviceWorker.getRegistration();
      const registration =
        existingReg ??
        (await Promise.race<ServiceWorkerRegistration>([
          navigator.serviceWorker.ready,
          new Promise<never>((_, reject) =>
            window.setTimeout(
              () =>
                reject(
                  new Error(
                    'Service Worker belum aktif di browser ini. Untuk uji Web Push di localhost, jalankan build preview: pnpm --filter @sakura/parents-pwa build && pnpm --filter @sakura/parents-pwa preview -- --port 5174',
                  ),
                ),
              3000,
            ),
          ),
        ]));
      const existing = await registration.pushManager.getSubscription();
      const subscription =
        existing ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidQuery.data.publicKey),
        }));

      const json = subscription.toJSON();
      if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) {
        return { ok: false, error: 'Gagal membuat token notifikasi perangkat.' };
      }

      await sakuraApi.push.subscribe({
        endpoint: json.endpoint,
        keys: { p256dh: json.keys.p256dh, auth: json.keys.auth },
        deviceLabel: /Android/.test(navigator.userAgent)
          ? 'Android'
          : /iPhone|iPad/.test(navigator.userAgent)
            ? 'iPhone / iPad'
            : 'Browser',
      });
      await queryClient.invalidateQueries({ queryKey: queryKeys.push.status });
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Gagal mengaktifkan notifikasi.',
      };
    } finally {
      setBusy(false);
    }
  }, [supported, vapidQuery.data, queryClient]);

  const disableNotifications = useCallback(async () => {
    if (!supported) return;
    setBusy(true);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await sakuraApi.push.unsubscribe({ endpoint: subscription.endpoint });
        await subscription.unsubscribe().catch(() => undefined);
      }
      await queryClient.invalidateQueries({ queryKey: queryKeys.push.status });
    } finally {
      setBusy(false);
    }
  }, [supported, queryClient]);

  const sendTest = useCallback(async () => {
    setBusy(true);
    try {
      return await sakuraApi.push.sendTest();
    } finally {
      setBusy(false);
    }
  }, []);

  return {
    uiState,
    busy,
    isLoading: vapidQuery.isLoading || statusQuery.isLoading,
    enableNotifications,
    disableNotifications,
    sendTest,
  };
}
