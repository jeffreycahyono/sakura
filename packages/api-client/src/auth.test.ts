import { describe, expect, it, vi } from 'vitest';
import { createSakuraApiClient } from './index.js';

const mockUser = {
  id: '00000000-0000-4000-8000-000000000001',
  role: 'SUPER_ADMIN' as const,
  branchId: null,
  branchCode: null,
  branchName: null,
  email: 'jeffreycahyono@gmail.com',
  phoneWhatsapp: '+6281100000000',
  fullName: 'Jeffrey Cahyono',
  nickname: 'Jeffrey',
  image: null,
  isActive: true,
};

const mockMe = {
  realUser: mockUser,
  effectiveUser: mockUser,
  impersonation: null,
  capabilities: {
    canImpersonate: true,
    allowedImpersonationRoles: ['OWNER', 'BRANCH_ADMIN', 'TEACHER', 'PARENT'],
    impersonationBranchScoped: false,
    assignableStaffRoles: ['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER'],
  },
};

describe('auth & impersonation API client', () => {
  it('sends credentials: include on auth requests and validates authMe responses', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(mockMe), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const api = createSakuraApiClient({ baseUrl: 'http://localhost:4000', fetchImpl: fetchMock });
    const me = await api.auth.me();

    expect(me.realUser.email).toBe('jeffreycahyono@gmail.com');
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ credentials: 'include' });
  });

  it('calls impersonation start/stop and audit log endpoints', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify(mockMe), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            data: [],
            meta: { page: 1, pageSize: 20, total: 0, totalPages: 0 },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    const api = createSakuraApiClient({ baseUrl: 'http://localhost:4000', fetchImpl: fetchMock });
    await api.impersonation.start({ targetUserId: mockUser.id, reason: 'Support' });
    const logs = await api.audit.listImpersonationLogs({ page: 1, pageSize: 20, activeOnly: true });

    expect(logs.meta.total).toBe(0);
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
      'http://localhost:4000/api/v1/auth/impersonation/start',
    );
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain(
      '/api/v1/audit/impersonation?page=1&pageSize=20&activeOnly=true',
    );
  });

  it('calls public-config, wa-magic verify, and google link-id-token endpoints', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            googleEnabled: true,
            googleClientId: 'client-id.apps.googleusercontent.com',
            branches: [],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(mockMe), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(mockMe), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );

    const api = createSakuraApiClient({ baseUrl: 'http://localhost:4000', fetchImpl: fetchMock });
    const cfg = await api.auth.getPublicConfig();
    expect(cfg.googleEnabled).toBe(true);
    await api.auth.verifyWaMagicLink({ token: 't'.repeat(32) });
    await api.auth.linkGoogleIdToken({ idToken: 'g'.repeat(40) });

    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
      'http://localhost:4000/api/v1/auth/public-config',
    );
    expect(String(fetchMock.mock.calls[1]?.[0])).toBe(
      'http://localhost:4000/api/v1/auth/wa-magic/verify',
    );
    expect(String(fetchMock.mock.calls[2]?.[0])).toBe(
      'http://localhost:4000/api/v1/auth/google/link-id-token',
    );
  });
});
