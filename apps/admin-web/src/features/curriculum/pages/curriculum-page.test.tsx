import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CurriculumPage } from './curriculum-page';

const mockUseAuth = vi.fn();
const mockListGrades = vi.fn();
const mockListBooks = vi.fn();
const mockListTopics = vi.fn();
const mockBulkDeleteBooks = vi.fn();
const mockSyncCapabilities = vi.fn();

vi.mock('../../auth/auth-context', () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock('../../../lib/api', () => ({
  sakuraApi: {
    curriculum: {
      listGrades: (...args: unknown[]) => mockListGrades(...args),
      listBooks: (...args: unknown[]) => mockListBooks(...args),
      listTopics: (...args: unknown[]) => mockListTopics(...args),
      bulkDeleteBooks: (...args: unknown[]) => mockBulkDeleteBooks(...args),
    },
    studentSync: {
      capabilities: (...args: unknown[]) => mockSyncCapabilities(...args),
    },
  },
}));

const BOOK_1 = '22222222-2222-4222-8222-222222222221';
const BOOK_2 = '22222222-2222-4222-8222-222222222222';

function renderPage() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <CurriculumPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('CurriculumPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSyncCapabilities.mockResolvedValue({
      googleSheets: {
        serviceAccountConfigured: true,
        serviceAccountEmail: 'sakura-sheets-sync@sakura-519210.iam.gserviceaccount.com',
        publicLinkFallbackEnabled: true,
      },
      agyAssist: { configured: false, url: null, defaultModel: null },
    });
    mockListGrades.mockResolvedValue([
      {
        id: '11111111-1111-4111-8111-111111111111',
        code: 'SD_G1',
        name: 'Grade 1',
        schoolLevel: 'SD',
        gradeOrder: 1,
        coverColorName: 'Hijau',
        coverColorHex: '#22C55E',
        targetBooksPerYear: 15,
        hasOfficialCertificate: true,
        minCouponsForCert: 8,
        minRegularBooksForCert: 10,
        minStarBooksForCert: 1,
        createdAt: '2026-01-01T00:00:00.000Z',
        booksCount: 2,
        activeBooksCount: 2,
        starBooksCount: 0,
      },
    ]);
    mockListBooks.mockResolvedValue({
      data: [
        {
          id: BOOK_1,
          curriculumGradeId: '11111111-1111-4111-8111-111111111111',
          curriculumGradeCode: 'SD_G1',
          curriculumGradeName: 'Grade 1',
          schoolLevel: 'SD',
          curriculumGradeOrder: 1,
          curriculumGradeColorHex: '#22C55E',
          bookLanguage: 'ID',
          bookCode: 'WHN-01',
          subjectPrefix: 'WHN',
          serialNumber: 1,
          title: 'Whole Numbers',
          category: 'REGULAR',
          isStarBook: false,
          hasEhbTest: true,
          totalPages: 37,
          sequenceOrder: 1,
          notes: null,
          isActive: true,
          topicsCount: 2,
          ehbTopicsCount: 1,
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        },
        {
          id: BOOK_2,
          curriculumGradeId: '11111111-1111-4111-8111-111111111111',
          curriculumGradeCode: 'SD_G1',
          curriculumGradeName: 'Grade 1',
          schoolLevel: 'SD',
          curriculumGradeOrder: 1,
          curriculumGradeColorHex: '#22C55E',
          bookLanguage: 'ID',
          bookCode: 'WHN-02',
          subjectPrefix: 'WHN',
          serialNumber: 2,
          title: 'Whole Numbers 2',
          category: 'REGULAR',
          isStarBook: false,
          hasEhbTest: true,
          totalPages: 36,
          sequenceOrder: 2,
          notes: null,
          isActive: true,
          topicsCount: 1,
          ehbTopicsCount: 0,
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      meta: { page: 1, pageSize: 25, total: 2, totalPages: 1 },
    });
    mockListTopics.mockResolvedValue([
      {
        id: 't-1',
        bookId: BOOK_1,
        topicNumber: 1,
        title: 'Bilangan 0 - 10',
        startPage: 1,
        endPage: 36,
        topicKind: 'MATERI',
        isEhbSection: false,
        notes: null,
        createdAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 't-2',
        bookId: BOOK_1,
        topicNumber: 2,
        title: 'Evaluasi Hasil Belajar',
        startPage: 37,
        endPage: 37,
        topicKind: 'EHB',
        isEhbSection: true,
        notes: null,
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ]);
    mockBulkDeleteBooks.mockResolvedValue({
      deletedCount: 2,
      deletedIds: [BOOK_1, BOOK_2],
      blockedBooks: [],
      notFoundIds: [],
    });
  });

  it('shows service account share email in Sync / Import dialog', async () => {
    mockUseAuth.mockReturnValue({ effectiveUser: { role: 'OWNER' } });
    const user = userEvent.setup();
    renderPage();

    await waitFor(() => expect(screen.getAllByText('WHN-01').length).toBeGreaterThan(0));
    await user.click(screen.getByRole('button', { name: /Sync \/ Import/i }));

    expect(
      await screen.findByText('sakura-sheets-sync@sakura-519210.iam.gserviceaccount.com'),
    ).toBeInTheDocument();
  });

  it('expands a book row lazily to browse materi', async () => {
    mockUseAuth.mockReturnValue({ effectiveUser: { role: 'TEACHER' } });
    const user = userEvent.setup();
    renderPage();

    await waitFor(() => expect(screen.getAllByText('WHN-01').length).toBeGreaterThan(0));
    await user.click(screen.getByRole('button', { name: /Lihat materi WHN-01/i }));

    expect((await screen.findAllByText('Bilangan 0 - 10')).length).toBeGreaterThan(0);
    expect(mockListTopics).toHaveBeenCalledTimes(1);
    expect(mockListTopics).toHaveBeenCalledWith(BOOK_1);
  });

  it('supports selecting multiple books and bulk deleting', async () => {
    mockUseAuth.mockReturnValue({ effectiveUser: { role: 'OWNER' } });
    const user = userEvent.setup();
    renderPage();

    await waitFor(() => expect(screen.getAllByText('WHN-01').length).toBeGreaterThan(0));
    await user.click(screen.getByRole('checkbox', { name: /Pilih semua buku di halaman ini/i }));

    const bulkBtn = await screen.findByRole('button', { name: /Hapus Terpilih \(2\)/i });
    await user.click(bulkBtn);

    const confirmBtn = await screen.findByRole('button', { name: /Ya, Hapus 2 Buku/i });
    await user.click(confirmBtn);

    await waitFor(() => {
      expect(mockBulkDeleteBooks).toHaveBeenCalledWith({ ids: [BOOK_1, BOOK_2] });
    });
  });

  it('hides write & delete actions for TEACHER (read-only view)', async () => {
    mockUseAuth.mockReturnValue({ effectiveUser: { role: 'TEACHER' } });
    renderPage();

    await waitFor(() => expect(screen.getAllByText('WHN-01').length).toBeGreaterThan(0));
    expect(screen.queryByRole('button', { name: /Tambah Buku/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Hapus WHN-01/i })).not.toBeInTheDocument();
  });

  it('renders error state when books query fails', async () => {
    mockUseAuth.mockReturnValue({ effectiveUser: { role: 'OWNER' } });
    mockListBooks.mockRejectedValueOnce(new Error('Network error'));
    renderPage();

    await waitFor(() => {
      expect(screen.getByText(/Network error/i)).toBeInTheDocument();
    });
  });
});
