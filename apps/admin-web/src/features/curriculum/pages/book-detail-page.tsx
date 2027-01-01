import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  ListOrdered,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import type {
  BookTopicDto,
  CreateBookInput,
  CreateBookTopicInput,
  LookupBookTopicsResponse,
  UpdateBookFormInput,
  UpdateBookTopicFormInput,
} from '@sakura/shared';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  ErrorState,
  Input,
  Label,
  PageHeader,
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
import { BulkTopicsDialog } from '../components/bulk-topics-dialog';
import { TopicFormDialog } from '../components/topic-form-dialog';
import {
  formatPageRange,
  getBookCategoryBadgeVariant,
  getBookCategoryLabel,
  getBookLanguageShortLabel,
  getBookTopicKindBadgeVariant,
  getBookTopicKindLabel,
} from '../view-models';

export function BookDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { effectiveUser } = useAuth();
  const queryClient = useQueryClient();

  const canManage =
    effectiveUser?.role === 'SUPER_ADMIN' || effectiveUser?.role === 'OWNER';

  const [editBookOpen, setEditBookOpen] = useState(false);
  const [deleteBookOpen, setDeleteBookOpen] = useState(false);
  const [topicDialogOpen, setTopicDialogOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<BookTopicDto | null>(null);
  const [bulkTopicsOpen, setBulkTopicsOpen] = useState(false);

  const [lookupStart, setLookupStart] = useState('1');
  const [lookupEnd, setLookupEnd] = useState('5');
  const [lookupResult, setLookupResult] = useState<LookupBookTopicsResponse | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const bookQuery = useQuery({
    queryKey: queryKeys.curriculum.bookDetail(id),
    queryFn: () => sakuraApi.curriculum.getBook(id),
    enabled: Boolean(id),
  });

  const gradesQuery = useQuery({
    queryKey: queryKeys.curriculum.grades,
    queryFn: () => sakuraApi.curriculum.listGrades(),
    enabled: canManage && editBookOpen,
  });

  const updateBookMutation = useMutation({
    mutationFn: (values: UpdateBookFormInput) => sakuraApi.curriculum.updateBook(id, values),
    onSuccess: async () => {
      toast.success('Data buku berhasil diperbarui.');
      setEditBookOpen(false);
      await queryClient.invalidateQueries({ queryKey: queryKeys.curriculum.all });
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const deleteBookMutation = useMutation({
    mutationFn: () => sakuraApi.curriculum.deleteBook(id),
    onSuccess: async () => {
      toast.success('Buku berhasil dihapus dari katalog.');
      setDeleteBookOpen(false);
      await queryClient.invalidateQueries({ queryKey: queryKeys.curriculum.all });
      navigate('/curriculum');
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const createTopicMutation = useMutation({
    mutationFn: (values: CreateBookTopicInput) => sakuraApi.curriculum.createTopic(id, values),
    onSuccess: async () => {
      toast.success('Submateri berhasil ditambahkan.');
      setTopicDialogOpen(false);
      await queryClient.invalidateQueries({ queryKey: queryKeys.curriculum.bookDetail(id) });
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const updateTopicMutation = useMutation({
    mutationFn: ({ topicId, values }: { topicId: string; values: UpdateBookTopicFormInput }) =>
      sakuraApi.curriculum.updateTopic(id, topicId, values),
    onSuccess: async () => {
      toast.success('Submateri berhasil diperbarui.');
      setTopicDialogOpen(false);
      setEditingTopic(null);
      await queryClient.invalidateQueries({ queryKey: queryKeys.curriculum.bookDetail(id) });
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const deleteTopicMutation = useMutation({
    mutationFn: (topicId: string) => sakuraApi.curriculum.deleteTopic(id, topicId),
    onSuccess: async () => {
      toast.success('Submateri berhasil dihapus.');
      await queryClient.invalidateQueries({ queryKey: queryKeys.curriculum.bookDetail(id) });
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const replaceTopicsMutation = useMutation({
    mutationFn: (topics: CreateBookTopicInput[]) =>
      sakuraApi.curriculum.replaceTopics(id, { topics }),
    onSuccess: async () => {
      toast.success('Daftar isi buku berhasil disimpan.');
      setBulkTopicsOpen(false);
      await queryClient.invalidateQueries({ queryKey: queryKeys.curriculum.bookDetail(id) });
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const lookupMutation = useMutation({
    mutationFn: () => {
      const start = Number(lookupStart);
      const end = lookupEnd.trim() ? Number(lookupEnd) : start;
      return sakuraApi.curriculum.lookupTopics(id, {
        pageStart: start,
        pageEnd: end,
      });
    },
    onSuccess: (res) => {
      setLookupError(null);
      setLookupResult(res);
    },
    onError: (err) => {
      setLookupResult(null);
      setLookupError(extractErrorMessage(err, 'Gagal mencari submateri.'));
    },
  });

  if (bookQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-56 w-full" />
      </div>
    );
  }

  if (bookQuery.isError || !bookQuery.data) {
    return (
      <ErrorState
        message={extractErrorMessage(bookQuery.error, 'Buku kurikulum tidak ditemukan.')}
        onRetry={() => void bookQuery.refetch()}
      />
    );
  }

  const book = bookQuery.data;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/curriculum">
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Kurikulum
          </Link>
        </Button>
      </div>

      <PageHeader
        title={`${book.bookCode} — ${book.title}`}
        description={`${book.curriculumGradeName} (${book.schoolLevel}) · Bahasa ${getBookLanguageShortLabel(book.bookLanguage)} · Prefiks ${book.subjectPrefix}`}
        action={
          canManage ? (
            <>
              <Button variant="secondary" onClick={() => setEditBookOpen(true)}>
                <Pencil className="h-4 w-4" />
                Edit Buku
              </Button>
              <Button
                variant="ghost"
                className="text-[var(--destructive)] hover:text-[var(--destructive)]"
                onClick={() => setDeleteBookOpen(true)}
              >
                <Trash2 className="h-4 w-4" />
                Hapus
              </Button>
            </>
          ) : undefined
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-[var(--muted-foreground)]">Tingkat &amp; Bahasa</div>
            <div className="mt-2 flex items-center gap-2 text-sm font-semibold">
              <span
                className="h-3 w-3 rounded-full border border-black/10"
                style={{ backgroundColor: book.curriculumGradeColorHex ?? '#94A3B8' }}
              />
              <span>{book.curriculumGradeName}</span>
              <Badge variant="outline">{getBookLanguageShortLabel(book.bookLanguage)}</Badge>
            </div>
            <div className="mt-1 text-[11px] tabular-nums text-[var(--muted-foreground)]">
              Urutan #{book.sequenceOrder}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-[var(--muted-foreground)]">Kategori &amp; Status</div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <Badge variant={getBookCategoryBadgeVariant(book.category)}>
                {book.isStarBook && <Star className="mr-1 h-3 w-3" />}
                {getBookCategoryLabel(book.category)}
              </Badge>
              <Badge variant={book.isActive ? 'success' : 'neutral'}>
                {book.isActive ? 'Aktif' : 'Nonaktif'}
              </Badge>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-[var(--muted-foreground)]">Evaluasi EHB &amp; Halaman</div>
            <div className="mt-2 text-sm font-semibold">
              {book.hasEhbTest ? 'Wajib EHB (KKM ≥ 70)' : 'Tanpa EHB (TK)'}
            </div>
            <div className="mt-1 text-[11px] tabular-nums text-[var(--muted-foreground)]">
              {book.totalPages ? `${book.totalPages} halaman total` : 'Total halaman belum diisi'}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-[var(--muted-foreground)]">Daftar Isi</div>
            <div className="mt-2 text-lg font-bold tabular-nums">{book.topics.length} submateri</div>
            <div className="mt-0.5 text-[11px] tabular-nums text-[var(--muted-foreground)]">
              {book.ehbTopicsCount} bagian EHB / Tes
            </div>
          </CardContent>
        </Card>
      </div>

      {book.isStarBook && (
        <div className="rounded-[var(--radius-sm)] border border-[var(--warning)]/40 bg-[var(--warning)]/10 px-4 py-3 text-xs text-[var(--foreground)]">
          <strong>Prasyarat Buku Bintang (RB-CUR-02):</strong> Siswa SD wajib menyelesaikan minimal{' '}
          <strong>10 Buku Reguler</strong> pada tingkat {book.curriculumGradeName} sebelum
          mengerjakan buku ini.
        </div>
      )}

      {book.notes && (
        <div className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/30 px-4 py-3 text-xs text-[var(--muted-foreground)]">
          <strong>Keterangan:</strong> {book.notes}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Search className="h-4 w-4 text-[var(--primary)]" />
            Uji Pencarian Submateri Otomatis (Simulasi Log Sesi Guru)
          </CardTitle>
          <CardDescription>
            Masukkan rentang halaman yang dikerjakan siswa untuk melihat judul submateri yang akan
            ditarik otomatis ke Log Harian &amp; Rapor Bulanan.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:items-end">
            <div className="space-y-1">
              <Label htmlFor="lookup-start" className="text-xs">
                Hal. Mulai
              </Label>
              <Input
                id="lookup-start"
                type="number"
                min={1}
                className="tabular-nums"
                value={lookupStart}
                onChange={(e) => setLookupStart(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="lookup-end" className="text-xs">
                Hal. Akhir
              </Label>
              <Input
                id="lookup-end"
                type="number"
                min={1}
                className="tabular-nums"
                value={lookupEnd}
                onChange={(e) => setLookupEnd(e.target.value)}
              />
            </div>
            <Button
              type="button"
              onClick={() => void lookupMutation.mutateAsync()}
              disabled={lookupMutation.isPending || book.topics.length === 0}
              className="col-span-2 sm:col-span-1"
            >
              Cari Submateri
            </Button>
          </div>

          {lookupError && <div className="text-xs text-[var(--destructive)]">{lookupError}</div>}

          {lookupResult && (
            <div className="space-y-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/30 p-3.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold tabular-nums">
                  {formatPageRange(lookupResult.effectivePageStart, lookupResult.effectivePageEnd)}
                </span>
                <Badge variant="neutral">{lookupResult.matchedTopics.length} submateri cocok</Badge>
                {lookupResult.includesEhbSection && (
                  <Badge variant="warning" className="gap-1">
                    <AlertTriangle className="h-3 w-3" />
                    Mencakup Bagian EHB
                  </Badge>
                )}
              </div>
              {lookupResult.matchedTopics.length === 0 ? (
                <p className="text-xs text-[var(--muted-foreground)]">
                  Tidak ada submateri yang mencakup rentang halaman ini.
                </p>
              ) : (
                <ul className="space-y-1.5 text-sm">
                  {lookupResult.matchedTopics.map((t) => (
                    <li
                      key={t.topicNumber}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
                    >
                      <span>
                        <span className="mr-2 font-mono text-[var(--muted-foreground)]">
                          #{t.topicNumber}
                        </span>
                        <span className="font-medium">{t.title}</span>
                        <Badge
                          variant={getBookTopicKindBadgeVariant(t.topicKind)}
                          className="ml-2"
                        >
                          {getBookTopicKindLabel(t.topicKind)}
                        </Badge>
                      </span>
                      <span className="tabular-nums text-[var(--muted-foreground)]">
                        {formatPageRange(t.startPage, t.endPage)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <ListOrdered className="h-4 w-4 text-[var(--primary)]" />
              Daftar Isi Submateri
            </CardTitle>
            <CardDescription>
              Urutan bab dan pemetaan halaman untuk buku {book.bookCode} (
              {getBookLanguageShortLabel(book.bookLanguage)}).
            </CardDescription>
          </div>
          {canManage && (
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={() => setBulkTopicsOpen(true)}>
                Editor Massal
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setEditingTopic(null);
                  setTopicDialogOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Tambah Submateri
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent>
          {book.topics.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="h-6 w-6" />}
              title="Belum ada daftar isi submateri"
              description="Tambahkan bab daftar isi agar form Log Sesi Harian Guru dapat menarik submateri otomatis."
              action={
                canManage ? (
                  <Button
                    size="sm"
                    onClick={() => {
                      setEditingTopic(null);
                      setTopicDialogOpen(true);
                    }}
                  >
                    <Plus className="h-4 w-4" />
                    Tambah Submateri Pertama
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-14">#</TableHead>
                    <TableHead>Judul Submateri</TableHead>
                    <TableHead className="w-28">Jenis</TableHead>
                    <TableHead className="w-32 text-right">Halaman</TableHead>
                    {canManage && <TableHead className="w-24 text-right">Aksi</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {book.topics.map((topic) => (
                    <TableRow key={topic.id}>
                      <TableCell className="text-xs tabular-nums text-[var(--muted-foreground)]">
                        {topic.topicNumber}
                      </TableCell>
                      <TableCell className="text-sm">
                        <div>{topic.title}</div>
                        {topic.notes && (
                          <div className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
                            {topic.notes}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getBookTopicKindBadgeVariant(topic.topicKind)}>
                          {getBookTopicKindLabel(topic.topicKind)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-xs tabular-nums">
                        {formatPageRange(topic.startPage, topic.endPage)}
                      </TableCell>
                      {canManage && (
                        <TableCell className="text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              aria-label={`Edit submateri ${topic.topicNumber}`}
                              onClick={() => {
                                setEditingTopic(topic);
                                setTopicDialogOpen(true);
                              }}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-[var(--destructive)]"
                              aria-label={`Hapus submateri ${topic.topicNumber}`}
                              onClick={() => void deleteTopicMutation.mutateAsync(topic.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {canManage && (
        <>
          <BookFormDialog
            open={editBookOpen}
            onOpenChange={setEditBookOpen}
            editingBook={book}
            grades={gradesQuery.data ?? []}
            isSubmitting={updateBookMutation.isPending}
            onCreate={async (_: CreateBookInput) => undefined}
            onUpdate={async (_bookId, values) => {
              await updateBookMutation.mutateAsync(values);
            }}
          />

          <TopicFormDialog
            open={topicDialogOpen}
            onOpenChange={(open) => {
              setTopicDialogOpen(open);
              if (!open) setEditingTopic(null);
            }}
            editingTopic={editingTopic}
            nextTopicNumber={
              book.topics.reduce((max, t) => Math.max(max, t.topicNumber), 0) + 1
            }
            totalPages={book.totalPages}
            isSubmitting={createTopicMutation.isPending || updateTopicMutation.isPending}
            onCreate={async (values) => {
              await createTopicMutation.mutateAsync(values);
            }}
            onUpdate={async (topicId, values) => {
              await updateTopicMutation.mutateAsync({ topicId, values });
            }}
          />

          <BulkTopicsDialog
            open={bulkTopicsOpen}
            onOpenChange={setBulkTopicsOpen}
            topics={book.topics}
            totalPages={book.totalPages}
            isSubmitting={replaceTopicsMutation.isPending}
            onSave={async (topics) => {
              await replaceTopicsMutation.mutateAsync(topics);
            }}
          />

          <Dialog open={deleteBookOpen} onOpenChange={setDeleteBookOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Hapus Buku {book.bookCode}?</DialogTitle>
                <DialogDescription>
                  Buku dan seluruh {book.topics.length} submaterinya akan dihapus permanen. Apabila
                  buku masih digunakan sebagai buku mulai siswa, penghapusan akan ditolak dan Anda
                  dapat menonaktifkan buku sebagai gantinya.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="secondary" onClick={() => setDeleteBookOpen(false)}>
                  Batal
                </Button>
                <Button
                  variant="destructive"
                  disabled={deleteBookMutation.isPending}
                  onClick={() => void deleteBookMutation.mutateAsync()}
                >
                  {deleteBookMutation.isPending ? 'Menghapus...' : 'Ya, Hapus Buku'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}
