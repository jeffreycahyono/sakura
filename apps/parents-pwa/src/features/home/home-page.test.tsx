import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ParentMeResponse } from '@sakura/shared';
import { sakuraApi } from '../../lib/api';
import { LanguageProvider } from '../../lib/i18n';
import { AuthProvider } from '../auth/auth-context';
import { HomePage } from './home-page';

const mockParentMe: ParentMeResponse = {
  id: 'parent-household-1',
  branchId: '11111111-1111-4111-8111-111111111111',
  branchCode: 'TKI',
  branchName: 'Sakamoto Kopo TKI',
  familyLabel: 'Keluarga Budi',
  displayName: 'Keluarga Budi',
  phoneSecondary: null,
  address: null,
  currentMember: {
    id: 'member-1',
    userId: '00000000-0000-4000-8000-000000000007',
    fullName: 'Ibu Sari',
    phoneWhatsapp: '+6281234567890',
    email: 'sari@gmail.com',
    emailVerified: true,
    relationship: 'MOTHER',
    isPrimaryContact: true,
    receiveWaNotifications: true,
  },
  coGuardians: [],
  children: [
    {
      id: 'child-1',
      nis: 'TKI-001',
      fullName: 'Budi Santoso',
      nickname: 'Budi',
      formalSchoolGrade: 'Grade 3',
      schoolLevel: 'SD',
      activeSakamotoGradeId: 'g-1',
      activeSakamotoGradeCode: 'L3',
      activeSakamotoGradeName: 'Level 3',
      activeSakamotoGradeColorHex: '#1B5EA8',
      bookLanguage: 'ID',
      classType: 'REGULAR',
      primaryTeacherId: 't-1',
      primaryTeacherName: 'Ms. Marlinne',
      status: 'ACTIVE',
      joinedDate: '2026-01-10',
      sessionCreditBalance: 8,
      rewardPointBalance: 120,
    },
    {
      id: 'child-2',
      nis: 'TKI-002',
      fullName: 'Ani Santoso',
      nickname: 'Ani',
      formalSchoolGrade: 'Grade 1',
      schoolLevel: 'SD',
      activeSakamotoGradeId: 'g-2',
      activeSakamotoGradeCode: 'L1',
      activeSakamotoGradeName: 'Level 1',
      activeSakamotoGradeColorHex: '#15803D',
      bookLanguage: 'ID',
      classType: 'REGULAR',
      primaryTeacherId: 't-2',
      primaryTeacherName: 'Ms. Dina',
      status: 'ACTIVE',
      joinedDate: '2026-03-01',
      sessionCreditBalance: 4,
      rewardPointBalance: 55,
    },
  ],
};

function renderHome() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <LanguageProvider>
        <AuthProvider>
          <HomePage />
        </AuthProvider>
      </LanguageProvider>
    </QueryClientProvider>,
  );
}

describe('HomePage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(sakuraApi.auth, 'me').mockResolvedValue({
      realUser: {
        id: '00000000-0000-4000-8000-000000000007',
        role: 'PARENT',
        branchId: '11111111-1111-4111-8111-111111111111',
        branchCode: 'TKI',
        branchName: 'Sakamoto Kopo TKI',
        email: 'sari@gmail.com',
        phoneWhatsapp: '+6281234567890',
        fullName: 'Ibu Sari',
        nickname: 'Sari',
        image: null,
        isActive: true,
        hasGoogleLinked: true,
      },
      effectiveUser: {
        id: '00000000-0000-4000-8000-000000000007',
        role: 'PARENT',
        branchId: '11111111-1111-4111-8111-111111111111',
        branchCode: 'TKI',
        branchName: 'Sakamoto Kopo TKI',
        email: 'sari@gmail.com',
        phoneWhatsapp: '+6281234567890',
        fullName: 'Ibu Sari',
        nickname: 'Sari',
        image: null,
        isActive: true,
        hasGoogleLinked: true,
      },
      impersonation: null,
      capabilities: {
        canImpersonate: false,
        allowedImpersonationRoles: [],
        impersonationBranchScoped: false,
        assignableStaffRoles: [],
      },
    });
  });

  it('switches between siblings using the Sibling Switcher tabs', async () => {
    const user = userEvent.setup();
    vi.spyOn(sakuraApi.parents, 'me').mockResolvedValue(mockParentMe);

    renderHome();

    expect(await screen.findByText('Budi Santoso')).toBeInTheDocument();
    expect(screen.getByText('120')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Ani' }));

    expect(await screen.findByText('Ani Santoso')).toBeInTheDocument();
    expect(screen.getByText('55')).toBeInTheDocument();
  });

  it('renders empty state when parent has no children linked', async () => {
    vi.spyOn(sakuraApi.parents, 'me').mockResolvedValue({ ...mockParentMe, children: [] });
    renderHome();
    expect(await screen.findByText(/Belum ada data anak tertaut/i)).toBeInTheDocument();
  });

  it('renders retryable error state when API fails', async () => {
    vi.spyOn(sakuraApi.parents, 'me').mockRejectedValue(new Error('Server sedang sibuk'));
    renderHome();
    await waitFor(() => expect(screen.getByText(/Server sedang sibuk/i)).toBeInTheDocument());
    expect(screen.getByRole('button', { name: /Coba Lagi/i })).toBeInTheDocument();
  });
});
