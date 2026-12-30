import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BranchWithCountsDto } from '@sakura/shared';
import { BranchesPage } from './branches-page';

const mockBranchesList = vi.fn();
const mockBranchesCreate = vi.fn();

vi.mock('../../../lib/api', () => ({
  sakuraApi: {
    branches: {
      list: (...args: unknown[]) => mockBranchesList(...args),
      create: (...args: unknown[]) => mockBranchesCreate(...args),
    },
  },
}));

const sampleBranch: BranchWithCountsDto = {
  id: '11111111-1111-4111-8111-111111111111',
  code: 'TKI',
  name: 'Sakamoto Center JMC Kopo TKI',
  legalEntityName: 'CV Kreatif Tangkas Logika',
  bankName: 'BCA',
  bankAccountNumber: '5151386688',
  bankAccountHolder: 'CV Kreatif Tangkas Logika',
  address: 'Taman Kopo Indah, Bandung',
  phoneWhatsapp: '+6281122334401',
  logoUrl: null,
  directorName: 'Vanny',
  directorSignatureUrl: null,
  defaultMaxSlotCapacity: 5,
  showEhbNumericScore: true,
  restrictTop3Predicates: false,
  isActive: true,
  createdAt: '2026-12-19T00:00:00.000Z',
  updatedAt: '2026-12-19T00:00:00.000Z',
  activeStaffCount: 2,
  activeRoomsCount: 5,
};

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <BranchesPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('BranchesPage', () => {
  beforeEach(() => {
    mockBranchesList.mockReset();
    mockBranchesCreate.mockReset();
  });

  it('shows loading skeleton while fetching', () => {
    mockBranchesList.mockImplementation(() => new Promise(() => {}));
    renderPage();
    expect(screen.getByLabelText('Memuat daftar cabang')).toBeInTheDocument();
  });

  it('shows empty state when no branches exist', async () => {
    mockBranchesList.mockResolvedValue([]);
    renderPage();
    expect(await screen.findByText('Belum ada cabang ditemukan')).toBeInTheDocument();
  });

  it('shows error state and retries on button click', async () => {
    const user = userEvent.setup();
    mockBranchesList
      .mockRejectedValueOnce(new Error('Koneksi terputus'))
      .mockResolvedValueOnce([sampleBranch]);

    renderPage();
    expect(await screen.findByRole('alert')).toHaveTextContent('Koneksi terputus');

    await user.click(screen.getByRole('button', { name: /coba lagi/i }));
    expect(await screen.findByText('Sakamoto Center JMC Kopo TKI')).toBeInTheDocument();
  });

  it('renders branch list and creates a new branch via dialog', async () => {
    const user = userEvent.setup();
    mockBranchesList.mockResolvedValue([sampleBranch]);
    mockBranchesCreate.mockResolvedValue({
      ...sampleBranch,
      id: '22222222-2222-4222-8222-222222222222',
      code: 'KBP',
      name: 'Sakamoto Center KBP',
      activeRoomsCount: 0,
      activeStaffCount: 0,
    });

    renderPage();
    expect(await screen.findByText('Sakamoto Center JMC Kopo TKI')).toBeInTheDocument();
    expect(screen.getByText('Nilai Angka EHB')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /tambah cabang/i }));
    await user.type(screen.getByLabelText(/kode cabang/i), 'kbp');
    await user.type(screen.getByLabelText(/nama resmi cabang/i), 'Sakamoto Center KBP');
    await user.click(screen.getByRole('button', { name: /simpan cabang/i }));

    await waitFor(() => {
      expect(mockBranchesCreate).toHaveBeenCalledTimes(1);
    });
    expect(mockBranchesCreate.mock.calls[0]?.[0]).toMatchObject({
      code: 'KBP',
      name: 'Sakamoto Center KBP',
    });
  });
});
