import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BookDetailPage } from './book-detail-page';

const mockUseAuth = vi.fn();
const mockGetBook = vi.fn();
const mockLookupTopics = vi.fn();

vi.mock('../../auth/auth-context', () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock('../../../lib/api', () => ({
  sakuraApi: {
    curriculum: {
      getBook: (...args: unknown[]) => mockGetBook(...args),
      listGrades: vi.fn().mockResolvedValue([]),
      lookupTopics: (...args: unknown[]) => mockLookupTopics(...args),
    },
  },
}));

const BOOK_ID = '22222222-2222-4222-8222-222222222222';

function renderDetail() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[`/curriculum/books/${BOOK_ID}`]}>
        <Routes>
          <Route path="/curriculum/books/:id" element={<BookDetailPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('BookDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetBook.mockResolvedValue({
      id: BOOK_ID,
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
      topics: [
        {
          id: 't1',
          bookId: BOOK_ID,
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
          id: 't2',
          bookId: BOOK_ID,
          topicNumber: 2,
          title: 'Evaluasi Hasil Belajar',
          startPage: 37,
          endPage: 37,
          topicKind: 'EHB',
          isEhbSection: true,
          notes: null,
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
    });
    mockLookupTopics.mockResolvedValue({
      bookId: BOOK_ID,
      bookCode: 'WHN-01',
      bookTitle: 'Whole Numbers',
      bookLanguage: 'ID',
      effectivePageStart: 1,
      effectivePageEnd: 5,
      includesEhbSection: false,
      matchedTopics: [
        {
          id: 't1',
          topicNumber: 1,
          title: 'Bilangan 0 - 10',
          startPage: 1,
          endPage: 36,
          topicKind: 'MATERI',
          isEhbSection: false,
          notes: null,
        },
      ],
    });
  });

  it('allows TEACHER to run page-range lookup while hiding edit/delete controls', async () => {
    mockUseAuth.mockReturnValue({ effectiveUser: { role: 'TEACHER' } });
    const user = userEvent.setup();
    renderDetail();

    await waitFor(() => {
      expect(screen.getByText(/WHN-01 — Whole Numbers/i)).toBeInTheDocument();
    });
    expect(screen.queryByRole('button', { name: /Edit Buku/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Editor Massal/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Cari Submateri/i }));
    await waitFor(() => {
      expect(mockLookupTopics).toHaveBeenCalledWith(BOOK_ID, {
        pageStart: 1,
        pageEnd: 5,
      });
      expect(screen.getByText(/1 submateri cocok/i)).toBeInTheDocument();
    });
  });
});
