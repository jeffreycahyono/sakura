import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { sakuraApi } from '../../lib/api';
import { AuthContext, type AuthContextValue } from '../auth/auth-context';
import { NotificationBell } from './notification-bell';

vi.mock('../../lib/api', () => ({
  API_BASE_URL: 'http://localhost:4000',
  sakuraApi: {
    notifications: {
      unreadCount: vi.fn(),
      list: vi.fn(),
      markRead: vi.fn(),
      markAllRead: vi.fn(),
    },
  },
}));

const authValue: AuthContextValue = {
  session: null,
  realUser: {
    id: 'u-1',
    role: 'BRANCH_ADMIN',
    branchId: 'b-1',
    branchCode: 'TKI',
    branchName: 'Sakamoto TKI',
    email: 'dina@sakura.test',
    phoneWhatsapp: '+628110000001',
    fullName: 'Dina',
    nickname: 'Dina',
    image: null,
    isActive: true,
    hasGoogleLinked: false,
  },
  effectiveUser: {
    id: 'u-1',
    role: 'BRANCH_ADMIN',
    branchId: 'b-1',
    branchCode: 'TKI',
    branchName: 'Sakamoto TKI',
    email: 'dina@sakura.test',
    phoneWhatsapp: '+628110000001',
    fullName: 'Dina',
    nickname: 'Dina',
    image: null,
    isActive: true,
    hasGoogleLinked: false,
  },
  impersonation: null,
  capabilities: {
    canImpersonate: false,
    allowedImpersonationRoles: [],
    impersonationBranchScoped: true,
    assignableStaffRoles: [],
  },
  isLoading: false,
  isAuthenticated: true,
  logout: vi.fn(),
  startImpersonation: vi.fn(),
  stopImpersonation: vi.fn(),
  refreshSession: vi.fn(),
};

describe('NotificationBell', () => {
  it('shows unread badge and differentiates registered parent vs unknown number notifications', async () => {
    vi.mocked(sakuraApi.notifications.unreadCount).mockResolvedValue({ unreadCount: 2 });
    vi.mocked(sakuraApi.notifications.list).mockResolvedValue({
      data: [
        {
          id: 'n-1',
          recipientUserId: 'u-1',
          branchId: 'b-1',
          branchCode: 'TKI',
          type: 'WA_INBOUND_PARENT',
          title: 'Pesan WA dari Orang Tua (TKI): Ibu Sari',
          body: 'Halo, izin besok ya.',
          linkUrl: '/whatsapp/inbox?conversationId=c-1',
          metadata: {},
          readAt: null,
          createdAt: '2026-12-31T05:00:00.000Z',
        },
        {
          id: 'n-2',
          recipientUserId: 'u-1',
          branchId: 'b-1',
          branchCode: 'TKI',
          type: 'WA_INBOUND_UNKNOWN',
          title: 'Pesan WA baru (Belum terdaftar · TKI): +62899111222',
          body: 'Biaya les berapa?',
          linkUrl: '/whatsapp/inbox?conversationId=c-2',
          metadata: {},
          readAt: null,
          createdAt: '2026-12-31T05:05:00.000Z',
        },
      ],
      meta: { page: 1, pageSize: 25, total: 2, totalPages: 1 },
    });

    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <AuthContext.Provider value={authValue}>
          <MemoryRouter>
            <NotificationBell />
          </MemoryRouter>
        </AuthContext.Provider>
      </QueryClientProvider>,
    );

    const badge = await screen.findByTestId('notification-unread-badge');
    expect(badge).toHaveTextContent('2');

    fireEvent.click(screen.getByRole('button', { name: /Notifikasi/i }));

    await waitFor(() => {
      expect(screen.getByText('Orang Tua Terdaftar')).toBeInTheDocument();
      expect(screen.getByText('Belum Terdaftar')).toBeInTheDocument();
    });
  });
});
