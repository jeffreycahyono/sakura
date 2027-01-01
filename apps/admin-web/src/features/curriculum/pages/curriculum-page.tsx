import { Fragment, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  FileUp,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  BOOK_CATEGORIES,
  BOOK_LANGUAGES,
  SCHOOL_LEVELS,
  type BookCategory,
  type BookDto,
  type BookLanguage,
  type CreateBookInput,
  type CurriculumGradeDto,
  type SchoolLevel,
  type UpdateBookFormInput,
  type UpdateCurriculumGradeInput,
} from '@sakura/shared';
import {
  Badge,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  ErrorState,
  Input,
  PageHeader,
  Select,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@sakura/ui';
import { useAuth } from '../../auth/auth-context';
import { sakuraApi } from '../../../lib/api';
import { queryKeys } from '../../../lib/query-keys';
import { extractErrorMessage } from '../../organization/view-models';
import { BookFormDialog } from '../components/book-form-dialog';
import { BookTopicsPreview } from '../components/book-topics-panel';
import { CurriculumTsvImportDialog } from '../components/curriculum-tsv-import-dialog';
import { GradeFormDialog } from '../components/grade-form-dialog';
import {
  formatGradeCertificateRule,
  getBookActionSummary,
  getBookCategoryBadgeVariant,
  getBookCategoryLabel,
  getBookLanguageShortLabel,
  groupGradesByLevel,
} from '../view-models';

export function CurriculumPage() {
  const { effectiveUser } = useAuth();
  const queryClient = useQueryClient();

  const canManage =
    effectiveUser?.role === 'SUPER_ADMIN' || effectiveUser?.role === 'OWNER';

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<SchoolLevel | ''>('');
  const [gradeFilter, setGradeFilter] = useState('');
  const [languageFilter, setLanguageFilter] = useState<BookLanguage | ''>('');
  const [categoryFilter, setCategoryFilter] = useState<BookCategory | ''>('');
  const [starFilter, setStarFilter] = useState<'all' | 'only_star'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [page, setPage] = useState(1);
  const pageSize = 25;

  const [editingGrade, setEditingGrade] = useState<CurriculumGradeDto | null>(null);
  const [bookDialogOpen, setBookDialogOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<BookDto | null>(null);
  const [tsvOpen, setTsvOpen] = useState(false);

  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [deletingBook, setDeletingBook] = useState<BookDto | null>(null);
  const [bulkDeleteConfirmOpen, setBulkDeleteConfirmOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [search]);

  const gradesQuery = useQuery({
    queryKey: queryKeys.curriculum.grades,
    queryFn: () => sakuraApi.curriculum.listGrades(),
  });

  const booksQueryParams = useMemo(
    () => ({
      page,
      pageSize,
      ...(gradeFilter ? { curriculumGradeId: gradeFilter } : {}),
      ...(levelFilter ? { schoolLevel: levelFilter } : {}),
      ...(languageFilter ? { bookLanguage: languageFilter } : {}),
      ...(categoryFilter ? { category: categoryFilter } : {}),
      ...(starFilter === 'only_star' ? { isStarBook: true } : {}),
      ...(statusFilter === 'active'
        ? { isActive: true }
        : statusFilter === 'inactive'
          ? { isActive: false }
          : {}),
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
    }),
    [
      page,
      pageSize,
      gradeFilter,
      levelFilter,
      languageFilter,
      categoryFilter,
      starFilter,
      statusFilter,
      debouncedSearch,
    ],
  );

  const booksQuery = useQuery({
    queryKey: queryKeys.curriculum.books(booksQueryParams),
    queryFn: () => sakuraApi.curriculum.listBooks(booksQueryParams),
  });

  const updateGradeMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: UpdateCurriculumGradeInput }) =>
      sakuraApi.curriculum.updateGrade(id, values),
    onSuccess: async () => {
      toast.success('Pengaturan tingkat kurikulum berhasil diperbarui.');
      setEditingGrade(null);
      await queryClient.invalidateQueries({ queryKey: queryKeys.curriculum.all });
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const createBookMutation = useMutation({
    mutationFn: (values: CreateBookInput) => sakuraApi.curriculum.createBook(values),
    onSuccess: async () => {
      toast.success('Buku baru berhasil ditambahkan ke katalog.');
      setBookDialogOpen(false);
      await queryClient.invalidateQueries({ queryKey: queryKeys.curriculum.all });
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const updateBookMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: UpdateBookFormInput }) =>
      sakuraApi.curriculum.updateBook(id, values),
    onSuccess: async () => {
      toast.success('Data buku berhasil diperbarui.');
      setBookDialogOpen(false);
      setEditingBook(null);
      await queryClient.invalidateQueries({ queryKey: queryKeys.curriculum.all });
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const deleteBookMutation = useMutation({
    mutationFn: (id: string) => sakuraApi.curriculum.deleteBook(id),
    onSuccess: async (_data, id) => {
      toast.success('Buku berhasil dihapus.');
      setDeletingBook(null);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      setExpandedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      await queryClient.invalidateQueries({ queryKey: queryKeys.curriculum.all });
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: (ids: string[]) => sakuraApi.curriculum.bulkDeleteBooks({ ids }),
    onSuccess: async (res) => {
      setBulkDeleteConfirmOpen(false);
      if (res.deletedCount > 0) {
        toast.success(`${res.deletedCount} buku berhasil dihapus.`);
      }
      if (res.blockedBooks.length > 0) {
        const codes = res.blockedBooks.map((b) => `${b.bookCode} (${b.bookLanguage})`).join(', ');
        toast.warning(
          `${res.blockedBooks.length} buku tidak dapat dihapus karena masih digunakan siswa: ${codes}.`,
        );
      }
      setSelectedIds((prev) => {
        const next = new Set(prev);
        for (const id of res.deletedIds) next.delete(id);
        for (const id of res.notFoundIds) next.delete(id);
        return next;
      });
      setExpandedIds((prev) => {
        const next = new Set(prev);
        for (const id of res.deletedIds) next.delete(id);
        return next;
      });
      await queryClient.invalidateQueries({ queryKey: queryKeys.curriculum.all });
    },
    onError: (err) => toast.error(extractErrorMessage(err, 'Gagal menghapus buku terpilih.')),
  });

  const grades = gradesQuery.data ?? [];
  const groupedGrades = useMemo(() => groupGradesByLevel(grades), [grades]);
  const books = booksQuery.data?.data ?? [];
  const meta = booksQuery.data?.meta;

  const selectedGrade = useMemo(
    () => grades.find((g) => g.id === gradeFilter) ?? null,
    [grades, gradeFilter],
  );

  const visibleIds = useMemo(() => books.map((b) => b.id), [books]);
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));
  const someVisibleSelected =
    visibleIds.some((id) => selectedIds.has(id)) && !allVisibleSelected;
  const allVisibleExpanded =
    visibleIds.length > 0 && visibleIds.every((id) => expandedIds.has(id));

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleExpandAllVisible = () => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (allVisibleExpanded) {
        for (const id of visibleIds) next.delete(id);
      } else {
        for (const id of visibleIds) next.add(id);
      }
      return next;
    });
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAllVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) {
        for (const id of visibleIds) next.delete(id);
      } else {
        for (const id of visibleIds) next.add(id);
      }
      return next;
    });
  };

  const columns = useMemo<ColumnDef<BookDto>[]>(() => {
    const cols: ColumnDef<BookDto>[] = [];

    if (canManage) {
      cols.push({
        id: 'select',
        header: () => (
          <input
            type="checkbox"
            aria-label="Pilih semua buku di halaman ini"
            checked={allVisibleSelected}
            ref={(el) => {
              if (el) el.indeterminate = someVisibleSelected;
            }}
            onChange={toggleSelectAllVisible}
            className="h-4 w-4 rounded border-[var(--border)] accent-[var(--primary)]"
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            aria-label={`Pilih ${row.original.bookCode} (${row.original.bookLanguage})`}
            checked={selectedIds.has(row.original.id)}
            onChange={() => toggleSelect(row.original.id)}
            className="h-4 w-4 rounded border-[var(--border)] accent-[var(--primary)]"
          />
        ),
      });
    }

    cols.push(
      {
        id: 'expand',
        header: () => (
          <button
            type="button"
            onClick={toggleExpandAllVisible}
            aria-label={allVisibleExpanded ? 'Tutup semua materi' : 'Buka semua materi'}
            title={allVisibleExpanded ? 'Tutup semua materi' : 'Buka semua materi'}
            className="inline-flex h-7 w-7 items-center justify-center rounded hover:bg-[var(--surface-muted)]"
          >
            {allVisibleExpanded ? (
              <ChevronsDownUp className="h-4 w-4 text-[var(--muted-foreground)]" />
            ) : (
              <ChevronsUpDown className="h-4 w-4 text-[var(--muted-foreground)]" />
            )}
          </button>
        ),
        cell: ({ row }) => {
          const isExpanded = expandedIds.has(row.original.id);
          return (
            <button
              type="button"
              onClick={() => toggleExpand(row.original.id)}
              aria-expanded={isExpanded}
              aria-label={
                isExpanded
                  ? `Tutup materi ${row.original.bookCode}`
                  : `Lihat materi ${row.original.bookCode}`
              }
              className="inline-flex h-7 w-7 items-center justify-center rounded hover:bg-[var(--surface-muted)]"
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4 text-[var(--primary)]" />
              ) : (
                <ChevronRight className="h-4 w-4 text-[var(--muted-foreground)]" />
              )}
            </button>
          );
        },
      },
      {
        accessorKey: 'sequenceOrder',
        header: () => <span className="tabular-nums">#</span>,
        cell: ({ row }) => (
          <span className="text-xs tabular-nums text-[var(--muted-foreground)]">
            {row.original.sequenceOrder}
          </span>
        ),
      },
      {
        accessorKey: 'bookCode',
        header: 'Kode & Judul',
        cell: ({ row }) => (
          <div className="min-w-[200px]">
            <Link
              to={`/curriculum/books/${row.original.id}`}
              className="inline-flex items-center gap-1.5 font-semibold text-[var(--primary)] hover:underline"
            >
              <span className="font-mono text-xs">{row.original.bookCode}</span>
              <span className="text-sm text-[var(--foreground)]">{row.original.title}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
            <div className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
              Prefiks: {row.original.subjectPrefix}
              {row.original.totalPages ? ` · ${row.original.totalPages} hal.` : ''}
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'curriculumGradeName',
        header: 'Tingkat',
        cell: ({ row }) => (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-muted)]/50 px-2.5 py-0.5 text-xs font-medium">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: row.original.curriculumGradeColorHex ?? '#94A3B8' }}
            />
            {row.original.curriculumGradeName}
          </span>
        ),
      },
      {
        accessorKey: 'bookLanguage',
        header: 'Bahasa',
        cell: ({ row }) => (
          <Badge variant="outline">{getBookLanguageShortLabel(row.original.bookLanguage)}</Badge>
        ),
      },
      {
        accessorKey: 'category',
        header: 'Kategori',
        cell: ({ row }) => (
          <div className="flex flex-wrap items-center gap-1">
            <Badge variant={getBookCategoryBadgeVariant(row.original.category)}>
              {row.original.isStarBook && <Star className="mr-1 h-3 w-3" />}
              {getBookCategoryLabel(row.original.category)}
            </Badge>
            {!row.original.isActive && <Badge variant="neutral">Nonaktif</Badge>}
          </div>
        ),
      },
      {
        accessorKey: 'topicsCount',
        header: () => <span className="block text-right">Daftar Isi</span>,
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => toggleExpand(row.original.id)}
            className="block w-full text-right text-xs tabular-nums hover:text-[var(--primary)]"
          >
            <div className="font-medium underline-offset-2 hover:underline">
              {row.original.topicsCount} bab
            </div>
            <div className="text-[11px] text-[var(--muted-foreground)]">
              {row.original.hasEhbTest
                ? row.original.ehbTopicsCount > 0
                  ? `${row.original.ehbTopicsCount} EHB`
                  : 'EHB wajib'
                : 'Tanpa EHB'}
            </div>
          </button>
        ),
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">Aksi</span>,
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-1">
            {canManage && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  aria-label={`Edit ${row.original.bookCode}`}
                  onClick={() => {
                    setEditingBook(row.original);
                    setBookDialogOpen(true);
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-[var(--destructive)] hover:text-[var(--destructive)]"
                  aria-label={`Hapus ${row.original.bookCode}`}
                  onClick={() => setDeletingBook(row.original)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </>
            )}
            <Button variant="ghost" size="sm" asChild>
              <Link to={`/curriculum/books/${row.original.id}`}>Detail</Link>
            </Button>
          </div>
        ),
      },
    );

    return cols;
  }, [
    canManage,
    allVisibleSelected,
    someVisibleSelected,
    allVisibleExpanded,
    selectedIds,
    expandedIds,
    visibleIds,
  ]);

  const table = useReactTable({
    data: books,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const hasFilters = Boolean(
    debouncedSearch ||
      levelFilter ||
      gradeFilter ||
      languageFilter ||
      categoryFilter ||
      starFilter !== 'all' ||
      statusFilter !== 'all',
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Master Kurikulum & Katalog Buku"
        description="Referensi terpusat Sakamoto Pusat untuk seluruh cabang (TK, SD, SMP) beserta daftar isi submateri per halaman."
        action={
          canManage ? (
            <>
              <Button variant="secondary" onClick={() => setTsvOpen(true)}>
                <FileUp className="h-4 w-4" />
                Sync / Import
              </Button>
              <Button
                onClick={() => {
                  setEditingBook(null);
                  setBookDialogOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Tambah Buku
              </Button>
            </>
          ) : undefined
        }
      />

      {/* Grade Overview Strip */}
      <section className="space-y-3" aria-label="Ringkasan Tingkat Kurikulum">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[var(--foreground)]">
            Tingkat Kurikulum Sakamoto
          </h2>
          {gradeFilter && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              onClick={() => {
                setGradeFilter('');
                setPage(1);
              }}
            >
              Tampilkan Semua Tingkat
            </Button>
          )}
        </div>

        {gradesQuery.isLoading ? (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        ) : gradesQuery.isError ? (
          <ErrorState
            message={extractErrorMessage(gradesQuery.error, 'Gagal memuat tingkat kurikulum.')}
            onRetry={() => void gradesQuery.refetch()}
          />
        ) : (
          <div className="space-y-3">
            {groupedGrades.map((group) => (
              <div key={group.level} className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  {group.label}
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                  {group.grades.map((grade) => {
                    const isSelected = gradeFilter === grade.id;
                    return (
                      <div
                        key={grade.id}
                        className={`group relative rounded-[var(--radius-sm)] border p-3 transition-colors ${
                          isSelected
                            ? 'border-[var(--primary)] bg-[var(--primary-soft)]/50'
                            : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--primary)]/50'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setGradeFilter(isSelected ? '' : grade.id);
                            setLevelFilter('');
                            setPage(1);
                          }}
                          className="block w-full text-left focus-visible:outline-none"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="h-3 w-3 shrink-0 rounded-full border border-black/10"
                              style={{ backgroundColor: grade.coverColorHex ?? '#94A3B8' }}
                            />
                            <span className="truncate text-sm font-semibold">{grade.name}</span>
                          </div>
                          <div className="mt-2 flex items-baseline gap-1">
                            <span className="text-lg font-bold tabular-nums">
                              {grade.booksCount ?? 0}
                            </span>
                            <span className="text-[11px] text-[var(--muted-foreground)]">
                              buku
                            </span>
                          </div>
                          <div className="mt-1 flex items-center gap-1 text-[10px] text-[var(--muted-foreground)]">
                            {grade.hasOfficialCertificate && (
                              <Award className="h-3 w-3 shrink-0 text-[var(--primary)]" />
                            )}
                            <span className="truncate" title={formatGradeCertificateRule(grade)}>
                              Target {grade.targetBooksPerYear ?? 0}/thn
                            </span>
                          </div>
                        </button>
                        {canManage && (
                          <button
                            type="button"
                            onClick={() => setEditingGrade(grade)}
                            aria-label={`Edit tingkat ${grade.name}`}
                            className="absolute right-2 top-2 rounded p-1 text-[var(--muted-foreground)] opacity-70 hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)] hover:opacity-100"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Filter Bar */}
      <Card>
        <CardContent className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative sm:col-span-2 lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode buku, judul, atau prefiks..."
              className="pl-9"
              aria-label="Cari buku"
            />
          </div>
          <Select
            aria-label="Filter jenjang"
            value={levelFilter}
            onChange={(e) => {
              setLevelFilter(e.target.value as SchoolLevel | '');
              setGradeFilter('');
              setPage(1);
            }}
          >
            <option value="">Semua Jenjang</option>
            {SCHOOL_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Filter bahasa buku"
            value={languageFilter}
            onChange={(e) => {
              setLanguageFilter(e.target.value as BookLanguage | '');
              setPage(1);
            }}
          >
            <option value="">Semua Bahasa</option>
            {BOOK_LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {getBookLanguageShortLabel(lang)}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Filter kategori"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value as BookCategory | '');
              setPage(1);
            }}
          >
            <option value="">Semua Kategori</option>
            {BOOK_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {getBookCategoryLabel(cat)}
              </option>
            ))}
          </Select>
          <div className="flex gap-2">
            <Select
              aria-label="Filter status buku"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'all' | 'active' | 'inactive');
                setPage(1);
              }}
            >
              <option value="all">Semua Status</option>
              <option value="active">Aktif</option>
              <option value="inactive">Nonaktif</option>
            </Select>
            <Button
              type="button"
              variant={starFilter === 'only_star' ? 'primary' : 'secondary'}
              size="icon"
              className="shrink-0"
              aria-label="Filter Buku Bintang"
              title="Hanya Buku Bintang"
              onClick={() => {
                setStarFilter((prev) => (prev === 'only_star' ? 'all' : 'only_star'));
                setPage(1);
              }}
            >
              <Star className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Selection Bar */}
      {canManage && selectedIds.size > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--destructive)]/30 bg-[var(--destructive)]/5 px-4 py-2.5 text-sm">
          <span className="font-medium tabular-nums">
            {selectedIds.size} buku dipilih
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSelectedIds(new Set())}
            >
              Batal Pilih
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setBulkDeleteConfirmOpen(true)}
            >
              <Trash2 className="h-4 w-4" />
              Hapus Terpilih ({selectedIds.size})
            </Button>
          </div>
        </div>
      )}

      {/* Books List */}
      {booksQuery.isLoading ? (
        <div className="space-y-2.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : booksQuery.isError ? (
        <ErrorState
          message={extractErrorMessage(booksQuery.error, 'Gagal memuat katalog buku.')}
          onRetry={() => void booksQuery.refetch()}
        />
      ) : books.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title={
            selectedGrade
              ? `Belum ada buku pada ${selectedGrade.name}`
              : hasFilters
                ? 'Tidak ada buku yang cocok'
                : 'Katalog buku masih kosong'
          }
          description={
            canManage
              ? 'Tambahkan buku satu per satu atau gunakan Sync / Import untuk memuat banyak buku & daftar isi sekaligus.'
              : 'Hubungi Owner atau Super Admin untuk melengkapi katalog tingkat ini.'
          }
          action={
            canManage ? (
              <div className="flex flex-wrap justify-center gap-2">
                <Button variant="secondary" size="sm" onClick={() => setTsvOpen(true)}>
                  <FileUp className="h-4 w-4" />
                  Sync / Import
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    setEditingBook(null);
                    setBookDialogOpen(true);
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Tambah Buku
                </Button>
              </div>
            ) : undefined
          }
        />
      ) : (
        <>
          {/* Desktop Expandable Table */}
          <Card className="hidden overflow-hidden lg:block">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((hg) => (
                  <TableRow key={hg.id}>
                    {hg.headers.map((header) => (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.map((row) => {
                  const isExpanded = expandedIds.has(row.original.id);
                  return (
                    <Fragment key={row.id}>
                      <TableRow data-state={selectedIds.has(row.original.id) ? 'selected' : undefined}>
                        {row.getVisibleCells().map((cell) => (
                          <TableCell key={cell.id}>
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </TableCell>
                        ))}
                      </TableRow>
                      {isExpanded && (
                        <TableRow className="bg-[var(--surface-muted)]/35 hover:bg-[var(--surface-muted)]/35">
                          <TableCell colSpan={columns.length} className="px-6 py-4">
                            <BookTopicsPreview
                              bookId={row.original.id}
                              bookCode={row.original.bookCode}
                            />
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  );
                })}
              </TableBody>
            </Table>
          </Card>

          {/* Mobile Cards with Expandable Materi & Select */}
          <div className="space-y-3 lg:hidden">
            {canManage && books.length > 0 && (
              <div className="flex items-center justify-between px-1 text-xs text-[var(--muted-foreground)]">
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAllVisible}
                    className="h-4 w-4 rounded border-[var(--border)] accent-[var(--primary)]"
                  />
                  <span>Pilih semua di halaman</span>
                </label>
                <button
                  type="button"
                  onClick={toggleExpandAllVisible}
                  className="font-medium text-[var(--primary)]"
                >
                  {allVisibleExpanded ? 'Tutup semua materi' : 'Buka semua materi'}
                </button>
              </div>
            )}
            {books.map((book) => {
              const isExpanded = expandedIds.has(book.id);
              return (
                <Card key={book.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-start gap-2.5">
                        {canManage && (
                          <input
                            type="checkbox"
                            aria-label={`Pilih ${book.bookCode} (${book.bookLanguage})`}
                            checked={selectedIds.has(book.id)}
                            onChange={() => toggleSelect(book.id)}
                            className="mt-1 h-4 w-4 shrink-0 rounded border-[var(--border)] accent-[var(--primary)]"
                          />
                        )}
                        <div className="min-w-0">
                          <Link
                            to={`/curriculum/books/${book.id}`}
                            className="block font-semibold text-[var(--foreground)] hover:text-[var(--primary)]"
                          >
                            <span className="mr-1.5 font-mono text-xs text-[var(--primary)]">
                              {book.bookCode}
                            </span>
                            {book.title}
                          </Link>
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-2 py-0.5 text-[11px] font-medium">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: book.curriculumGradeColorHex ?? '#94A3B8' }}
                              />
                              {book.curriculumGradeName}
                            </span>
                            <Badge variant="outline">
                              {getBookLanguageShortLabel(book.bookLanguage)}
                            </Badge>
                            <Badge variant={getBookCategoryBadgeVariant(book.category)}>
                              {getBookCategoryLabel(book.category)}
                            </Badge>
                            {!book.isActive && <Badge variant="neutral">Nonaktif</Badge>}
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs tabular-nums text-[var(--muted-foreground)]">
                        #{book.sequenceOrder}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5 text-xs text-[var(--muted-foreground)]">
                      <button
                        type="button"
                        onClick={() => toggleExpand(book.id)}
                        className="inline-flex min-h-[36px] items-center gap-1 font-medium text-[var(--primary)]"
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                        <span className="tabular-nums">{getBookActionSummary(book)}</span>
                      </button>
                      <div className="flex items-center gap-1">
                        {canManage && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="min-h-[36px]"
                              onClick={() => {
                                setEditingBook(book);
                                setBookDialogOpen(true);
                              }}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-9 w-9 text-[var(--destructive)]"
                              aria-label={`Hapus ${book.bookCode}`}
                              onClick={() => setDeletingBook(book)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                        <Button variant="soft" size="sm" className="min-h-[36px]" asChild>
                          <Link to={`/curriculum/books/${book.id}`}>Buka</Link>
                        </Button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-3 border-t border-[var(--border)] pt-3">
                        <BookTopicsPreview bookId={book.id} bookCode={book.bookCode} />
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Pagination */}
          {meta && meta.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--muted-foreground)]">
              <span className="tabular-nums">
                Menampilkan {books.length} dari {meta.total} buku (Halaman {meta.page} /{' '}
                {meta.totalPages})
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={meta.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Sebelumnya
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={meta.page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Berikutnya
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {canManage && (
        <>
          <GradeFormDialog
            open={Boolean(editingGrade)}
            onOpenChange={(open) => {
              if (!open) setEditingGrade(null);
            }}
            grade={editingGrade}
            isSubmitting={updateGradeMutation.isPending}
            onSubmit={async (id, values) => {
              await updateGradeMutation.mutateAsync({ id, values });
            }}
          />

          <BookFormDialog
            open={bookDialogOpen}
            onOpenChange={(open) => {
              setBookDialogOpen(open);
              if (!open) setEditingBook(null);
            }}
            editingBook={editingBook}
            grades={grades}
            defaultGradeId={gradeFilter || null}
            isSubmitting={createBookMutation.isPending || updateBookMutation.isPending}
            onCreate={async (values) => {
              await createBookMutation.mutateAsync(values);
            }}
            onUpdate={async (id, values) => {
              await updateBookMutation.mutateAsync({ id, values });
            }}
          />

          <CurriculumTsvImportDialog
            open={tsvOpen}
            onOpenChange={setTsvOpen}
            onCommitted={async () => {
              await queryClient.invalidateQueries({ queryKey: queryKeys.curriculum.all });
            }}
          />

          {/* Single Delete Confirmation */}
          <Dialog
            open={Boolean(deletingBook)}
            onOpenChange={(open) => {
              if (!open) setDeletingBook(null);
            }}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  Hapus Buku {deletingBook?.bookCode} ({deletingBook?.bookLanguage})?
                </DialogTitle>
                <DialogDescription>
                  Buku <strong>{deletingBook?.title}</strong> beserta{' '}
                  {deletingBook?.topicsCount ?? 0} submaterinya akan dihapus permanen. Buku yang
                  masih direferensikan oleh siswa akan ditolak.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="secondary" onClick={() => setDeletingBook(null)}>
                  Batal
                </Button>
                <Button
                  variant="destructive"
                  disabled={deleteBookMutation.isPending}
                  onClick={() => deletingBook && void deleteBookMutation.mutateAsync(deletingBook.id)}
                >
                  {deleteBookMutation.isPending ? 'Menghapus...' : 'Ya, Hapus Buku'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Bulk Delete Confirmation */}
          <Dialog open={bulkDeleteConfirmOpen} onOpenChange={setBulkDeleteConfirmOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Hapus {selectedIds.size} Buku Terpilih?</DialogTitle>
                <DialogDescription>
                  Seluruh buku yang dipilih beserta daftar materinya akan dihapus permanen. Buku
                  yang masih dipakai oleh data siswa akan dilewati secara otomatis dan dilaporkan.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="secondary" onClick={() => setBulkDeleteConfirmOpen(false)}>
                  Batal
                </Button>
                <Button
                  variant="destructive"
                  disabled={bulkDeleteMutation.isPending}
                  onClick={() => void bulkDeleteMutation.mutateAsync(Array.from(selectedIds))}
                >
                  {bulkDeleteMutation.isPending
                    ? 'Menghapus...'
                    : `Ya, Hapus ${selectedIds.size} Buku`}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}
