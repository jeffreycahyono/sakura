import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { Bell, Home, UserRound } from 'lucide-react';
import { Badge, SakuraLogo, cn } from '@sakura/ui';
import { useLanguage } from '../lib/i18n';
import { useAuth } from '../features/auth/auth-context';
import { ImpersonationBanner } from '../features/auth/impersonation-banner';
import { AppVersionFooter } from './app-version-footer';

export function MobileShell({ children }: { children: ReactNode }) {
  const { effectiveUser } = useAuth();
  const { t } = useLanguage();

  const navItems = [
    { to: '/', label: t('navHome'), icon: Home, end: true },
    { to: '/notifications', label: t('navNotifications'), icon: Bell, end: false },
    { to: '/profile', label: t('navProfile'), icon: UserRound, end: false },
  ] as const;

  return (
    <div className="min-h-dvh bg-[var(--background)]">
      <ImpersonationBanner />

      <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col bg-[var(--background)] sm:shadow-[var(--shadow-sm)]">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 py-3 backdrop-blur pt-safe">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <SakuraLogo size={36} />
              <div className="min-w-0">
                <div className="truncate text-base font-bold leading-tight text-[var(--foreground)]">
                  Sakamoto Parent
                </div>
                <div className="truncate text-xs text-[var(--muted-foreground)]">
                  {effectiveUser?.branchName ?? t('brandSubtitle')}
                </div>
              </div>
            </div>
            {effectiveUser?.branchCode && (
              <Badge
                variant="outline"
                className="shrink-0 border-[var(--primary)]/30 bg-[var(--primary-soft)] font-semibold text-[var(--primary)]"
              >
                {effectiveUser.branchCode}
              </Badge>
            )}
          </div>
        </header>

        {/* Main scrollable area */}
        <main className="flex-1 space-y-5 px-4 py-5 pb-28">
          {children}
          <AppVersionFooter className="border-t border-[var(--border)] pt-4" />
        </main>

        {/* Fixed 3-tab bottom bar */}
        <nav
          aria-label="Navigasi utama"
          className="fixed bottom-0 left-1/2 z-40 w-full max-w-[480px] -translate-x-1/2 border-t border-[var(--border)] bg-[var(--surface)] pb-safe"
        >
          <div className="grid grid-cols-3">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-[64px] flex-col items-center justify-center gap-1 px-2 py-2 text-xs font-semibold transition-colors',
                    isActive
                      ? 'text-[var(--primary)]'
                      : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        'flex h-8 w-14 items-center justify-center rounded-full transition-colors',
                        isActive ? 'bg-[var(--primary-soft)]' : 'bg-transparent',
                      )}
                    >
                      <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 2} />
                    </span>
                    <span>{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}
