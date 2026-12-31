import { useCallback, useEffect, useState } from 'react';
import { detectInstallState, type InstallPlatformState } from '../../lib/parent-view-models';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'sakura.parents.installDismissUntil';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function readIsStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const mq =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(display-mode: standalone)').matches
      : false;
  const iosStandalone = Boolean((window.navigator as { standalone?: boolean }).standalone);
  return mq || iosStandalone;
}

function readIsDismissed(): boolean {
  if (typeof window === 'undefined') return false;
  const raw = window.localStorage.getItem(DISMISS_KEY);
  if (!raw) return false;
  const until = Number(raw);
  return Number.isFinite(until) && Date.now() < until;
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(readIsStandalone);
  const [dismissed, setDismissed] = useState<boolean>(readIsDismissed);

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsStandalone(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const state: InstallPlatformState = detectInstallState({
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
    isStandalone,
    hasDeferredPrompt: deferredPrompt !== null,
  });

  const triggerInstall = useCallback(async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    if (outcome === 'accepted') {
      setIsStandalone(true);
      return true;
    }
    return false;
  }, [deferredPrompt]);

  const dismiss = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now() + SEVEN_DAYS_MS));
    }
    setDismissed(true);
  }, []);

  return {
    state,
    isInstalled: state === 'installed',
    dismissed,
    canInstallNative: state === 'native',
    isIosSafari: state === 'ios_safari',
    triggerInstall,
    dismiss,
  };
}
