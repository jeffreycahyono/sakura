import { useEffect, useState } from 'react';
import { VersionFooter } from '@sakura/ui';
import { sakuraApi } from '../../lib/api';

const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.0.0';

let cachedApiVersion: string | null = null;
let inflightVersionRequest: Promise<string | null> | null = null;

async function fetchApiVersion(): Promise<string | null> {
  if (cachedApiVersion) return cachedApiVersion;
  const liveFn = sakuraApi.health?.live;
  if (typeof liveFn !== 'function') return null;

  if (!inflightVersionRequest) {
    inflightVersionRequest = liveFn()
      .then((res) => {
        const version = res.version?.trim() || null;
        if (version) cachedApiVersion = version;
        return version;
      })
      .catch(() => null)
      .finally(() => {
        inflightVersionRequest = null;
      });
  }

  return inflightVersionRequest;
}

export function AppVersionFooter({ className }: { className?: string }) {
  const [apiVersion, setApiVersion] = useState<string | null>(cachedApiVersion);

  useEffect(() => {
    let active = true;
    void fetchApiVersion().then((version) => {
      if (active && version) {
        setApiVersion(version);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <VersionFooter
      appLabel="Admin Web"
      appVersion={APP_VERSION}
      apiVersion={apiVersion}
      className={className}
    />
  );
}
