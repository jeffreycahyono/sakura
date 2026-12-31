import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BranchWithCountsDto, UserDto } from '@sakura/shared';
import { UsersPage } from './users-page';

const mockBranchesList = vi.fn();
const mockUsersList = vi.fn();
const mockUsersGet = vi.fn();
const mockUsersCreate = vi.fn();
const mockUsersUpdate = vi.fn();

vi.mock('../../../lib/api', () => ({
  sakuraApi: {
    branches: {
      list: (...args: unknown[]) => mockBranchesList(...args),
    },
    users: {
      list: (...args: unknown[]) => mockUsersList(...args),
      get: (...args: unknown[]) => mockUsersGet(...args),
      create: (...args: unknown[]) => mockUsersCreate(...args),
      update: (...args: unknown[]) => mockUsersUpdate(...args),
    },
  },
}));

const tkiBranch: BranchWithCountsDto = {
  id: '11111111-1111-4111-8111-111111111111',
  code: 'TKI',
  name: 'Sakamoto Center JMC Kopo TKI',
  legalEntityName: null,
  bankName: null,
  bankAccountNumber: null,
  bankAccountHolder: null,
  address: null,
  phoneWhatsapp: null,
  logoUrl: null,
  directorName: 'Vanny',
  directorSignatureUrl: null,
  defaultMaxSlotCapacity: 5,
  showEhbNumericScore: true,
  restrictTop3Predicates: false,
  isActive: true,
  createdAt: '2026-12-19T00:00:00.000Z',
  updatedAt: '2026-12-19T00:00:00.000Z',
  activeStaffCount: 1,
  activeRoomsCount: 5,
};

const teacherUser: UserDto = {
  id: '33333333-3333-4333-8333-333333333333',
  branchId: tkiBranch.id,
  branchCode: 'TKI',
  branchName: tkiBranch.name,
  role: 'TEACHER',
  email: 'marlinne@sakamoto-center.id',
  phoneWhatsapp: '+6281100000004',
  fullName: 'Marlinne',
  nickname: 'Ms. Marlinne',
  teacherSpecialization: 'SD Grade 1-2',
  signatureImageUrl: null,
  isActive: true,
  lastLoginAt: null,
  createdAt: '2026-12-19T00:00:00.000Z',
  updatedAt: '2026-12-19T00:00:00.000Z',
};

function renderPage(initialEntries: string[] = ['/users']) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        <UsersPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('UsersPage', () => {
  beforeEach(() => {
    mockBranchesList.mockReset();
    mockUsersList.mockReset();
    mockUsersGet.mockReset();
    mockUsersCreate.mockReset();
    mockUsersUpdate.mockReset();

    mockBranchesList.mockResolvedValue([tkiBranch]);
    mockUsersList.mockResolvedValue({
      data: [teacherUser],
      meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
    });
    mockUsersGet.mockResolvedValue(teacherUser);
  });

  it('renders staff directory and applies role filter', async () => {
    const user = userEvent.setup();
    renderPage();

    expect((await screen.findAllByText('Marlinne')).length).toBeGreaterThan(0);

    await user.selectOptions(screen.getByLabelText('Filter peran'), 'TEACHER');
    await waitFor(() => {
      expect(mockUsersList).toHaveBeenLastCalledWith(
        expect.objectContaining({ role: 'TEACHER', page: 1 }),
      );
    });
  });

  it('toggles branch field dynamically when role switches between TEACHER and OWNER', async () => {
    const user = userEvent.setup();
    mockUsersCreate.mockResolvedValue({
      ...teacherUser,
      id: '55555555-5555-4555-8555-555555555555',
      role: 'OWNER',
      branchId: null,
      fullName: 'Vanny',
    });

    renderPage();
    await screen.findAllByText('Marlinne');

    await user.click(screen.getByRole('button', { name: /tambah staf/i }));
    // Default role is TEACHER -> branch & specialization visible
    expect(screen.getByLabelText(/cabang \*/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/spesialisasi jenjang/i)).toBeInTheDocument();

    // Switch to OWNER -> branch hidden & specialization hidden
    await user.selectOptions(screen.getByLabelText(/peran \*/i), 'OWNER');
    expect(screen.queryByLabelText(/cabang \*/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/spesialisasi jenjang/i)).not.toBeInTheDocument();

    await user.type(screen.getByLabelText(/nama lengkap/i), 'Vanny');
    await user.click(screen.getByRole('button', { name: /^tambah staf$/i }));

    await waitFor(() => {
      expect(mockUsersCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          role: 'OWNER',
          branchId: null,
          fullName: 'Vanny',
        }),
      );
    });
  });

  it('shows validation error when submitting TEACHER without branch', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findAllByText('Marlinne');

    await user.click(screen.getByRole('button', { name: /tambah staf/i }));
    await user.selectOptions(screen.getByLabelText(/cabang \*/i), '');
    await user.type(screen.getByLabelText(/nama lengkap/i), 'Guru Tanpa Cabang');
    await user.click(screen.getByRole('button', { name: /^tambah staf$/i }));

    expect(
      await screen.findByText(/wajib ditetapkan ke satu cabang/i),
    ).toBeInTheDocument();
    expect(mockUsersCreate).not.toHaveBeenCalled();
  });

  it('requires confirmation before deactivating a staff member', async () => {
    const user = userEvent.setup();
    mockUsersUpdate.mockResolvedValue({ ...teacherUser, isActive: false });

    renderPage();
    await screen.findAllByText('Marlinne');

    await user.click(screen.getByRole('button', { name: 'Nonaktifkan Marlinne' }));
    expect(screen.getByText('Nonaktifkan Akun Staf?')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /ya, nonaktifkan/i }));
    await waitFor(() => {
      expect(mockUsersUpdate).toHaveBeenCalledWith(teacherUser.id, { isActive: false });
    });
  });

  it('initializes role/search filters and auto-opens StaffFormDialog from URL deep-link params', async () => {
    const user = userEvent.setup();
    renderPage([`/users?role=TEACHER&search=Marlinne&edit=${teacherUser.id}`]);

    await waitFor(() => {
      expect(mockUsersList).toHaveBeenCalledWith({
        role: 'TEACHER',
        search: 'Marlinne',
        page: 1,
        pageSize: 20,
      });
    });

    await waitFor(() => {
      expect(mockUsersGet).toHaveBeenCalledWith(teacherUser.id);
    });

    expect(await screen.findByText('Ubah Data Staf')).toBeInTheDocument();
    expect(screen.getByLabelText(/nama lengkap/i)).toHaveValue('Marlinne');
    expect(screen.getByLabelText('Filter peran')).toHaveValue('TEACHER');
    expect(screen.getByLabelText('Cari staf')).toHaveValue('Marlinne');

    await user.click(screen.getByRole('button', { name: /batal/i }));
    await waitFor(() => {
      expect(screen.queryByText('Ubah Data Staf')).not.toBeInTheDocument();
    });
    // Closing should not re-open the dialog
    expect(mockUsersGet).toHaveBeenCalledTimes(1);
  });
});
