import { cn } from '../lib/utils.js';

export interface VersionFooterProps {
  /** Human-readable frontend app label, e.g. "Admin Web" or "Parents PWA". */
  appLabel: string;
  /** Semantic version of the current frontend build. */
  appVersion: string;
  /** Live semantic version reported by the API `/health/live` endpoint. */
  apiVersion?: string | null;
  className?: string;
}

function formatVersion(version: string | null | undefined): string | null {
  if (!version) return null;
  const trimmed = version.trim();
  if (!trimmed) return null;
  return trimmed.startsWith('v') ? trimmed : `v${trimmed}`;
}

export function VersionFooter({
  appLabel,
  appVersion,
  apiVersion,
  className,
}: VersionFooterProps) {
  const formattedApp = formatVersion(appVersion) ?? 'v0.0.0';
  const formattedApi = formatVersion(apiVersion);

  return (
    <footer
      className={cn(
        'text-center text-xs text-[var(--muted-foreground)] tabular-nums',
        className,
      )}
    >
      <span>
        {appLabel} {formattedApp}
      </span>
      <span className="mx-1.5 opacity-60" aria-hidden="true">
        ·
      </span>
      <span>{formattedApi ? `API ${formattedApi}` : 'API —'}</span>
    </footer>
  );
}
