import { Fragment, useMemo, useState } from 'react';
import { NavLink, useNavigate, useOutlet } from 'react-router-dom';
import {
  BookOpen,
  Building2,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  ShieldCheck,
  UserCheck,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Badge,
  Button,
  Drawer,
  DrawerContent,
  DrawerTitle,
  SAKURA_BRAND,
  SakuraLogo,
  cn,
} from '@sakura/ui';
import { useAuth } from '../../features/auth/auth-context';
import { ImpersonationBanner } from '../../features/auth/impersonation-banner';
import { ImpersonationSwitcher } from '../../features/auth/impersonation-switcher';
import { getRoleBadgeVariant, getRoleLabel } from '../../features/organization/view-models';
import { NotificationBell } from '../../features/realtime/notification-bell';
import { AppVersionFooter } from './app-version-footer';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end: boolean;
}

function BrandMark() {
  return (
    <div className="flex items-center gap-2.5" title={SAKURA_BRAND.fullName}>
      <SakuraLogo size={36} />
      <div className="min-w-0 leading-tight">
        <div className="text-sm font-bold tracking-tight text-[var(--foreground)]">
          {SAKURA_BRAND.name}
        </div>
        <div className="truncate text-[11px] font-medium text-[var(--muted-foreground)]">
          {SAKURA_BRAND.organization}
        </div>
      </div>
    </div>
  );
}

function NavList({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  return (
    <nav aria-label="Navigasi utama" className="flex flex-col gap-1">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex min-h-[44px] items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]',
                isActive
                  ? 'bg-[var(--primary-soft)] font-semibold text-[var(--primary)]'
                  : 'font-medium text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]',
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}

export function AppShell() {
  const { effectiveUser, realUser, impersonation, capabilities, logout } = useAuth();
  const navigate = useNavigate();
  const outlet = useOutlet();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const navItems = useMemo<NavItem[]>(() => {
    const role = effectiveUser?.role;
    if (!role) return [];

    if (role === 'TEACHER') {
      return [
        { to: '/teacher', label: 'Dasbor Guru', icon: GraduationCap, end: true },
        { to: '/students', label: 'Siswa Cabang', icon: Users, end: false },
        { to: '/parents', label: 'Orang Tua', icon: UserRound, end: false },
        { to: '/curriculum', label: 'Kurikulum', icon: BookOpen, end: false },
      ];
    }

    if (role === 'PARENT') {
      return [{ to: '/parent-portal', label: 'Portal Orang Tua', icon: Users, end: true }];
    }

    const items: NavItem[] = [
      { to: '/', label: 'Ringkasan', icon: LayoutDashboard, end: true },
      { to: '/branches', label: 'Cabang', icon: Building2, end: false },
      { to: '/users', label: 'Staf & Pengguna', icon: Users, end: false },
      { to: '/parents', label: 'Orang Tua', icon: UserRound, end: false },
      { to: '/students', label: 'Siswa', icon: GraduationCap, end: false },
      { to: '/curriculum', label: 'Kurikulum', icon: BookOpen, end: false },
      { to: '/whatsapp', label: 'WhatsApp', icon: MessageSquare, end: false },
    ];

    if (role === 'SUPER_ADMIN' && !impersonation) {
      items.push({ to: '/audit', label: 'Log Audit', icon: ShieldCheck, end: false });
    }

    return items;
  }, [effectiveUser?.role, impersonation]);

  const handleLogout = async () => {
    await logout();
    toast.success('Anda telah keluar dari sesi.');
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[var(--border)] bg-[var(--surface)] lg:flex">
        <div className="flex h-16 items-center border-b border-[var(--border)] px-5">
          <BrandMark />
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <div className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            Menu Utama
          </div>
          <NavList items={navItems} />
        </div>
        <div className="border-t border-[var(--border)] p-4">
          {effectiveUser && (
            <div className="mb-3 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/60 p-3 text-xs leading-relaxed">
              <div className="truncate font-semibold text-[var(--foreground)]">
                {effectiveUser.fullName}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <Badge variant={getRoleBadgeVariant(effectiveUser.role)}>
                  {getRoleLabel(effectiveUser.role)}
                </Badge>
                {effectiveUser.branchCode && (
                  <Badge variant="outline">{effectiveUser.branchCode}</Badge>
                )}
              </div>
              {realUser && realUser.id !== effectiveUser.id && (
                <div className="mt-1.5 text-[11px] text-[var(--muted-foreground)]">
                  Sesi asli: {realUser.fullName}
                </div>
              )}
            </div>
          )}
          <div className="flex flex-col gap-1.5">
            {capabilities.canImpersonate && (
              <Button
                variant="secondary"
                size="sm"
                className="min-h-[40px] w-full justify-start"
                onClick={() => setSwitcherOpen(true)}
              >
                <UserCheck className="h-4 w-4" />
                Login Sebagai...
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="min-h-[40px] w-full justify-start text-[var(--muted-foreground)] hover:text-[var(--destructive)]"
              onClick={() => void handleLogout()}
            >
              <LogOut className="h-4 w-4" />
              Keluar
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <ImpersonationBanner onOpenSwitcher={() => setSwitcherOpen(true)} />

        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="min-h-[44px] min-w-[44px] lg:hidden"
              aria-label="Buka menu navigasi"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="lg:hidden">
              <BrandMark />
            </div>
            <div className="hidden text-sm font-medium text-[var(--muted-foreground)] lg:block">
              {SAKURA_BRAND.fullName}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <NotificationBell />
            {capabilities.canImpersonate && !impersonation && (
              <Button
                variant="secondary"
                size="sm"
                className="min-h-[40px]"
                onClick={() => setSwitcherOpen(true)}
              >
                <UserCheck className="h-4 w-4" />
                <span className="hidden sm:inline">Login Sebagai</span>
              </Button>
            )}
            {effectiveUser && (
              <Badge
                variant={getRoleBadgeVariant(effectiveUser.role)}
                className="hidden gap-1.5 px-2.5 py-1 sm:inline-flex"
              >
                <span>{effectiveUser.fullName}</span>
                <span>·</span>
                <span>{getRoleLabel(effectiveUser.role)}</span>
                {effectiveUser.branchCode && <span>({effectiveUser.branchCode})</span>}
              </Badge>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="min-h-[40px] min-w-[40px] lg:hidden"
              aria-label="Keluar"
              onClick={() => void handleLogout()}
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-8 sm:px-6 lg:py-8 lg:pb-10">
          <Fragment key={effectiveUser?.id ?? 'anonymous'}>{outlet}</Fragment>
          <AppVersionFooter className="mt-10 border-t border-[var(--border)] pt-4" />
        </main>
      </div>

      {/* Mobile Slide-Over Menu Drawer */}
      <Drawer open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <DrawerContent side="left" aria-describedby={undefined} className="flex flex-col p-0">
          <DrawerTitle className="sr-only">Menu Navigasi</DrawerTitle>
          <div className="border-b border-[var(--border)] px-5 py-4 pr-14">
            <BrandMark />
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-4">
            <div className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
              Menu Utama
            </div>
            <NavList items={navItems} onNavigate={() => setMobileMenuOpen(false)} />
          </div>
          <div className="space-y-3 border-t border-[var(--border)] p-4">
            {effectiveUser && (
              <div className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/60 p-3 text-xs leading-relaxed">
                <div className="truncate font-semibold text-[var(--foreground)]">
                  {effectiveUser.fullName}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <Badge variant={getRoleBadgeVariant(effectiveUser.role)}>
                    {getRoleLabel(effectiveUser.role)}
                  </Badge>
                  {effectiveUser.branchCode && (
                    <Badge variant="outline">{effectiveUser.branchCode}</Badge>
                  )}
                </div>
                {realUser && realUser.id !== effectiveUser.id && (
                  <div className="mt-1.5 text-[11px] text-[var(--muted-foreground)]">
                    Sesi asli: {realUser.fullName}
                  </div>
                )}
              </div>
            )}
            <div className="space-y-1.5">
              {capabilities.canImpersonate && (
                <Button
                  variant="secondary"
                  className="min-h-[44px] w-full justify-start"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setSwitcherOpen(true);
                  }}
                >
                  <UserCheck className="h-4 w-4" />
                  Login Sebagai...
                </Button>
              )}
              <Button
                variant="ghost"
                className="min-h-[44px] w-full justify-start text-[var(--destructive)]"
                onClick={() => {
                  setMobileMenuOpen(false);
                  void handleLogout();
                }}
              >
                <LogOut className="h-4 w-4" />
                Keluar
              </Button>
            </div>
          </div>
        </DrawerContent>
      </Drawer>

      {/* Impersonation Switcher (Dialog / Bottom Drawer) */}
      <ImpersonationSwitcher open={switcherOpen} onOpenChange={setSwitcherOpen} />
    </div>
  );
}
