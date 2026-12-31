import type { AuthUserSummary } from '@sakura/shared';

export type GreetingKey = 'morning' | 'afternoon' | 'evening' | 'night';
export type InstallPlatformState = 'installed' | 'native' | 'ios_safari' | 'unsupported';

export function getGreetingKeyByHour(hour: number): GreetingKey {
  if (hour >= 4 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 15) return 'afternoon';
  if (hour >= 15 && hour < 18) return 'evening';
  return 'night';
}

export function formatPhoneDisplay(phone: string | null | undefined): string {
  if (!phone) return '—';
  const trimmed = phone.trim();
  if (!trimmed) return '—';

  const local = trimmed.startsWith('+62') ? `0${trimmed.slice(3)}` : trimmed;
  const digits = local.replace(/\D/g, '');
  if (digits.length >= 10 && digits.startsWith('0')) {
    return `${digits.slice(0, 4)}-${digits.slice(4, 8)}-${digits.slice(8)}`;
  }
  return trimmed;
}

export function extractFriendlyError(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message.trim().length > 0) {
    return err.message;
  }
  if (err && typeof err === 'object' && 'message' in err) {
    const msg = (err as { message?: unknown }).message;
    if (typeof msg === 'string' && msg.trim().length > 0) {
      return msg;
    }
  }
  return fallback;
}

export interface ShouldPromptGoogleLinkInput {
  user: AuthUserSummary | null;
  isImpersonating: boolean;
  googleEnabled: boolean;
  snoozeUntilMs: number | null;
  nowMs: number;
}

export function shouldPromptGoogleLink(input: ShouldPromptGoogleLinkInput): boolean {
  if (!input.user) return false;
  if (input.user.role !== 'PARENT') return false;
  if (input.isImpersonating) return false;
  if (!input.googleEnabled) return false;
  if (input.user.hasGoogleLinked) return false;
  if (input.snoozeUntilMs !== null && input.nowMs < input.snoozeUntilMs) return false;
  return true;
}

export interface DetectInstallStateInput {
  userAgent: string;
  isStandalone: boolean;
  hasDeferredPrompt: boolean;
}

export function detectInstallState(input: DetectInstallStateInput): InstallPlatformState {
  if (input.isStandalone) return 'installed';
  if (input.hasDeferredPrompt) return 'native';

  const ua = input.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  if (isIos && isSafari) return 'ios_safari';

  return 'unsupported';
}

export function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}
