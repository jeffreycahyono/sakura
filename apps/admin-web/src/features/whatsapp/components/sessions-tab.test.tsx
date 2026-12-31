import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { sakuraApi } from '../../../lib/api';
import { SessionsTab } from './sessions-tab';

vi.mock('../../../lib/api', () => ({
  API_BASE_URL: 'http://localhost:4000',
  sakuraApi: {
    whatsapp: {
      readiness: vi.fn(),
      sessions: {
        list: vi.fn(),
        init: vi.fn(),
        getQr: vi.fn(),
        requestPairingCode: vi.fn(),
        restart: vi.fn(),
        stop: vi.fn(),
        logout: vi.fn(),
        syncWebhook: vi.fn(),
        syncMessages: vi.fn(),
        sendTestOtp: vi.fn(),
      },
    },
  },
}));

function renderWithProviders(ui: React.ReactElement) {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('SessionsTab', () => {
  it('renders branch session cards, readiness checklist, and initializes session on click', async () => {
    vi.mocked(sakuraApi.whatsapp.sessions.list).mockResolvedValue({
      wahaConfigured: true,
      wahaReachable: true,
      wahaBaseUrl: 'http://localhost:4444',
      webhookPublicUrlConfigured: false,
      webhookSecretConfigured: true,
      sessions: [
        {
          id: null,
          branchId: '11111111-1111-4111-8111-111111111111',
          branchCode: 'TKI',
          branchName: 'Sakamoto TKI',
          sessionName: 'sakura-tki',
          engine: 'WEBJS',
          status: 'NOT_CREATED',
          connectedPhone: null,
          connectedPushName: null,
          webhookConfigured: false,
          lastConnectedAt: null,
          lastDisconnectedAt: null,
          lastError: null,
          updatedAt: null,
        },
        {
          id: '22222222-2222-4222-8222-222222222222',
          branchId: '33333333-3333-4333-8333-333333333333',
          branchCode: 'KBP',
          branchName: 'Sakamoto KBP',
          sessionName: 'sakura-kbp',
          engine: 'WEBJS',
          status: 'WORKING',
          connectedPhone: '+6281122334402',
          connectedPushName: 'Admin KBP',
          webhookConfigured: false,
          lastConnectedAt: '2026-12-31T05:00:00.000Z',
          lastDisconnectedAt: null,
          lastError: null,
          updatedAt: '2026-12-31T05:00:00.000Z',
        },
      ],
    });
    vi.mocked(sakuraApi.whatsapp.readiness).mockResolvedValue({
      readyForParentsPwaOtp: true,
      wahaConfigured: true,
      wahaReachable: true,
      webhookPublicUrlConfigured: false,
      webhookSecretConfigured: true,
      parentsPwaUrlConfigured: true,
      parentsPwaPublicUrl: 'http://localhost:5174',
      fallbackSession: null,
      workingBranchSessions: 1,
      totalBranches: 2,
      checks: [
        {
          key: 'waha_reachable',
          label: 'Worker WAHA Core dapat dijangkau',
          ok: true,
          severity: 'REQUIRED',
          detail: 'Worker WAHA merespons normal.',
        },
      ],
    });
    vi.mocked(sakuraApi.whatsapp.sessions.init).mockResolvedValue({
      id: '44444444-4444-4444-8444-444444444444',
      branchId: '11111111-1111-4111-8111-111111111111',
      branchCode: 'TKI',
      branchName: 'Sakamoto TKI',
      sessionName: 'sakura-tki',
      engine: 'WEBJS',
      status: 'SCAN_QR_CODE',
      connectedPhone: null,
      connectedPushName: null,
      webhookConfigured: false,
      lastConnectedAt: null,
      lastDisconnectedAt: null,
      lastError: null,
      updatedAt: '2026-12-31T06:00:00.000Z',
    });
    vi.mocked(sakuraApi.whatsapp.sessions.getQr).mockResolvedValue({
      branchId: '11111111-1111-4111-8111-111111111111',
      sessionName: 'sakura-tki',
      status: 'SCAN_QR_CODE',
      qrDataUrl: 'data:image/png;base64,ZmFrZQ==',
      rawValue: null,
      fetchedAt: '2026-12-31T06:00:00.000Z',
    });

    renderWithProviders(<SessionsTab />);

    expect(await screen.findByText('Sakamoto TKI')).toBeInTheDocument();
    expect(screen.getByText('Sakamoto KBP')).toBeInTheDocument();
    expect(screen.getByText('Siap OTP')).toBeInTheDocument();
    expect(screen.getByText('Mode Dev (Pull Sync)')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Buat & Mulai Sesi/i }));

    await waitFor(() => {
      expect(sakuraApi.whatsapp.sessions.init).toHaveBeenCalledWith(
        '11111111-1111-4111-8111-111111111111',
        {},
      );
    });
    expect(await screen.findByAltText('QR code WhatsApp cabang TKI')).toBeInTheDocument();
  });
});
