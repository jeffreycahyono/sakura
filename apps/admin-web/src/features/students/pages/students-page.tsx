import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { ArrowUpRight, FileSpreadsheet, GraduationCap, Pencil, Plus, RotateCcw, Search } from 'lucide-react';
import { toast } from 'sonner';
import {
  BOOK_LANGUAGES,
  CLASS_TYPES,
  SCHOOL_LEVELS,
  STUDENT_STATUSES,
  isGlobalRole,
  type BookLanguage,
  type ClassType,
  type CreateStudentInput,
  type SchoolLevel,
  type StudentDto,
  type StudentStatus,
  type UpdateStudentFormInput,
} from '@sakura/shared';
import {
  Badge,
  Button,
  Card,
  CardContent,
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
import { StudentFormDialog } from '../components/student-form-dialog';
import {
  BookLanguageBadge,
  ClassTypeBadge,
  SakamotoGradePill,
  StudentStatusBadge,
} from '../components/student-status-badge';
import {
  buildTeacherQuickLink,
  getBookLanguageLabel,
  getClassTypeLabel,
  getStudentStatusLabel,
} from '../view-models';

export function StudentsPage() {
  const { effectiveUser } = useAuth();
  const queryClient = useQueryClient();

  const isTeacher = effectiveUser?.role === 'TEACHER';
  const canManage =
    effectiveUser?.role === 'SUPER_ADMIN' ||
    effectiveUser?.role === 'OWNER' ||
    effectiveUser?.role === 'BRANCH_ADMIN';
  const showBranchFilter = effectiveUser ? isGlobalRole(effectiveUser.role) : false;

  const [teacherMode, setTeacherMode] = useState<'mine' | 'backup'>('mine');
  const [search, setSearch] = useState('');
  const [branchId, setBranchId] = useState('');
  const [statusFilter, setStatusFilter] = useState<StudentStatus | ''>('');
  const [levelFilter, setLevelFilter] = useState<SchoolLevel | ''>('');
  const [gradeFilter, setGradeFilter] = useState('');
  const [languageFilter, setLanguageFilter] = useState<BookLanguage | ''>('');
  const [classTypeFilter, setClassTypeFilter] = useState<ClassType | ''>('');
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [page, setPage] = useState(1);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);

  const queryParams = useMemo(
    () => ({
      page,
      pageSize: 20,
      ...(search.trim() ? { search: search.trim() } : {}),
      ...(showBranchFilter && branchId ? { branchId } : {}),
      ...(isTeacher && teacherMode === 'mine' ? { onlyMyStudents: true } : {}),
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(levelFilter ? { schoolLevel: levelFilter } : {}),
      ...(gradeFilter ? { activeSakamotoGradeId: gradeFilter } : {}),
      ...(languageFilter ? { bookLanguage: languageFilter } : {}),
      ...(classTypeFilter ? { classType: classTypeFilter } : {}),
      ...(canManage && includeDeleted ? { includeDeleted: true } : {}),
    }),
    [
      page,
      search,
      showBranchFilter,
      branchId,
      isTeacher,
      teacherMode,
      statusFilter,
      levelFilter,
      gradeFilter,
      languageFilter,
      classTypeFilter,
      canManage,
      includeDeleted,
    ],
  );

  const studentsQuery = useQuery({
    queryKey: queryKeys.students.list(queryParams),
    queryFn: () => sakuraApi.students.list(queryParams),
  });

  const gradesQuery = useQuery({
    queryKey: queryKeys.curriculum.grades,
    queryFn: () => sakuraApi.curriculum.listGrades(),
  });

  const branchesQuery = useQuery({
    queryKey: queryKeys.branches.list(),
    queryFn: () => sakuraApi.branches.list(),
    enabled: canManage,
  });

  const parentsQuery = useQuery({
    queryKey: queryKeys.parents.list({ page: 1, pageSize: 100 }),
    queryFn: () => sakuraApi.parents.list({ page: 1, pageSize: 100 }),
    enabled: canManage && dialogOpen,
  });

  const teachersQuery = useQuery({
    queryKey: queryKeys.users.list({ role: 'TEACHER', page: 1, pageSize: 100 }),
    queryFn: () => sakuraApi.users.list({ role: 'TEACHER', page: 1, pageSize: 100 }),
    enabled: canManage && dialogOpen,
  });

  const editingStudentQuery = useQuery({
    queryKey: queryKeys.students.detail(editingStudentId ?? ''),
    queryFn: () => sakuraApi.students.get(editingStudentId!, { includeDeleted: true }),
    enabled: Boolean(editingStudentId) && dialogOpen,
  });

  const createMutation = useMutation({
    mutationFn: (input: CreateStudentInput) => sakuraApi.students.create(input),
    onSuccess: async () => {
      toast.success('Siswa baru berhasil didaftarkan.');
      setDialogOpen(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.students.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.parents.all }),
      ]);
    },
    onError: (err) => toast.error(extractErrorMessage(err, 'Gagal mendaftarkan siswa.')),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateStudentFormInput }) =>
      sakuraApi.students.update(id, input),
    onSuccess: async (_, vars) => {
      toast.success('Data siswa berhasil diperbarui.');
      setDialogOpen(false);
      setEditingStudentId(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.students.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.students.detail(vars.id) }),
      ]);
    },
    onError: (err) => toast.error(extractErrorMessage(err, 'Gagal memperbarui data siswa.')),
  });

  const restoreMutation = useMutation({
    mutationFn: (id: string) => sakuraApi.students.restore(id),
    onSuccess: async () => {
      toast.success('Data siswa berhasil dipulihkan.');
      await queryClient.invalidateQueries({ queryKey: queryKeys.students.all });
    },
    onError: (err) => toast.error(extractErrorMessage(err, 'Gagal memulihkan siswa.')),
  });

  const columns = useMemo<ColumnDef<StudentDto>[]>(
    () => [
      {
        accessorKey: 'fullName',
        header: 'Siswa',
        cell: ({ row }) => (
          <div className="min-w-[200px]">
            <Link
              to={`/students/${row.original.id}`}
              className="font-semibold text-[var(--foreground)] hover:text-[var(--primary)] hover:underline"
            >
              {row.original.fullName}
            </Link>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
              <span className="tabular-nums">{row.original.nis ?? 'Tanpa NIS'}</span>
              {row.original.nickname && <span>· {row.original.nickname}</span>}
              <Badge variant="outline">{row.original.branchCode}</Badge>
              {row.original.deletedAt && <Badge variant="neutral">Terhapus</Badge>}
            </div>
          </div>
        ),
      },
      {
        id: 'grades',
        header: 'Formal vs Sakamoto',
        cell: ({ row }) => (
          <div className="space-y-1">
            <div className="text-xs text-[var(--muted-foreground)]">
              Sekolah: {row.original.formalSchoolGrade}
            </div>
            <SakamotoGradePill
              name={row.original.activeSakamotoGradeName}
              colorHex={row.original.activeSakamotoGradeColorHex}
            />
          </div>
        ),
      },
      {
        id: 'program',
        header: 'Program',
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            <BookLanguageBadge language={row.original.bookLanguage} />
            <ClassTypeBadge classType={row.original.classType} />
          </div>
        ),
      },
      {
        id: 'parentTeacher',
        header: 'Wali & Guru Utama',
        cell: ({ row }) => {
          const teacherLabel =
            row.original.primaryTeacherNickname ?? row.original.primaryTeacherName;
          return (
            <div className="space-y-0.5 text-xs">
              <div>
                <Link
                  to={`/parents/${row.original.parentId}`}
                  title="Buka detail orang tua"
                  className="inline-flex items-center gap-1 font-medium text-[var(--foreground)] hover:text-[var(--primary)] hover:underline"
                >
                  <span>{row.original.parentName}</span>
                  <ArrowUpRight className="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
                </Link>
              </div>
              <div>
                {row.original.primaryTeacherId && teacherLabel && canManage ? (
                  <Link
                    to={buildTeacherQuickLink(
                      row.original.primaryTeacherId,
                      row.original.primaryTeacherName ?? row.original.primaryTeacherNickname,
                    )}
                    title="Buka & ubah data guru"
                    className="inline-flex items-center gap-1 text-[var(--muted-foreground)] hover:text-[var(--primary)] hover:underline"
                  >
                    <span>{teacherLabel}</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
                  </Link>
                ) : (
                  <span className="text-[var(--muted-foreground)]">
                    {teacherLabel ?? 'Guru belum ditetapkan'}
                  </span>
                )}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StudentStatusBadge status={row.original.status} />,
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => (
          <div className="flex justify-end gap-1">
            <Button variant="ghost" size="sm" asChild>
              <Link to={`/students/${row.original.id}`}>Detail</Link>
            </Button>
            {canManage && !row.original.deletedAt && (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Edit ${row.original.fullName}`}
                onClick={() => {
                  setEditingStudentId(row.original.id);
                  setDialogOpen(true);
                }}
              >
                <Pencil className="h-4 w-4" />
              </Button>
            )}
            {canManage && row.original.deletedAt && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void restoreMutation.mutateAsync(row.original.id)}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Pulihkan
              </Button>
            )}
          </div>
        ),
      },
    ],
    [canManage, restoreMutation],
  );

  const rows = studentsQuery.data?.data ?? [];
  const meta = studentsQuery.data?.meta;

  const table = useReactTable({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title={isTeacher ? 'Siswa Cabang' : 'Data Master Siswa'}
        description={
          isTeacher
            ? 'Lihat siswa bimbingan utama Anda atau beralih ke semua siswa cabang untuk Mode Guru Pengganti (Backup).'
            : 'Kelola pendaftaran siswa, penempatan UPT, guru pembimbing utama, serta pemisahan kelas formal dan tingkat Sakamoto.'
        }
        action={
          canManage ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" asChild>
                <Link to="/students/sync">
                  <FileSpreadsheet className="h-4 w-4" />
                  Sinkronisasi Sheet
                </Link>
              </Button>
              <Button
                onClick={() => {
                  setEditingStudentId(null);
                  setDialogOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Daftarkan Siswa
              </Button>
            </div>
          ) : undefined
        }
      />

      {/* Teacher Backup Mode Switcher */}
      {isTeacher && (
        <div
          role="tablist"
          aria-label="Mode tampilan siswa guru"
          className="inline-flex w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] p-1 sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={teacherMode === 'mine'}
            onClick={() => {
              setTeacherMode('mine');
              setPage(1);
            }}
            className={`min-h-[40px] flex-1 rounded-[var(--radius-sm)] px-4 text-sm font-medium transition-colors sm:flex-initial ${
              teacherMode === 'mine'
                ? 'bg-[var(--primary)] text-white'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            Siswa Bimbingan Saya
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={teacherMode === 'backup'}
            onClick={() => {
              setTeacherMode('backup');
              setPage(1);
            }}
            className={`min-h-[40px] flex-1 rounded-[var(--radius-sm)] px-4 text-sm font-medium transition-colors sm:flex-initial ${
              teacherMode === 'backup'
                ? 'bg-[var(--primary)] text-white'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            Semua Siswa Cabang (Mode Backup)
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <Card>
        <CardContent className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
            <Input
              aria-label="Cari siswa"
              placeholder="Cari NIS, nama siswa, panggilan, wali, atau nomor WA..."
              className="pl-9"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          {showBranchFilter && (
            <Select
              aria-label="Filter cabang"
              value={branchId}
              onChange={(e) => {
                setBranchId(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Semua Cabang</option>
              {(branchesQuery.data ?? []).map((b) => (
                <option key={b.id} value={b.id}>
                  {b.code} — {b.name}
                </option>
              ))}
            </Select>
          )}

          <Select
            aria-label="Filter status siswa"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as StudentStatus | '');
              setPage(1);
            }}
          >
            <option value="">Semua Status</option>
            {STUDENT_STATUSES.map((st) => (
              <option key={st} value={st}>
                {getStudentStatusLabel(st)}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Filter jenjang"
            value={levelFilter}
            onChange={(e) => {
              setLevelFilter(e.target.value as SchoolLevel | '');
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
            aria-label="Filter tingkat Sakamoto"
            value={gradeFilter}
            onChange={(e) => {
              setGradeFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Semua Tingkat Sakamoto</option>
            {(gradesQuery.data ?? []).map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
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
            {BOOK_LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {getBookLanguageLabel(l)}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Filter tipe kelas"
            value={classTypeFilter}
            onChange={(e) => {
              setClassTypeFilter(e.target.value as ClassType | '');
              setPage(1);
            }}
          >
            <option value="">Semua Tipe Kelas</option>
            {CLASS_TYPES.map((ct) => (
              <option key={ct} value={ct}>
                {getClassTypeLabel(ct)}
              </option>
            ))}
          </Select>

          {canManage && (
            <label className="flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] px-3 text-xs text-[var(--muted-foreground)]">
              <input
                type="checkbox"
                checked={includeDeleted}
                onChange={(e) => {
                  setIncludeDeleted(e.target.checked);
                  setPage(1);
                }}
              />
              <span>Tampilkan data terhapus</span>
            </label>
          )}
        </CardContent>
      </Card>

      {studentsQuery.isLoading ? (
        <div className="space-y-3" aria-label="Memuat data siswa">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : studentsQuery.isError ? (
        <ErrorState
          message={extractErrorMessage(studentsQuery.error, 'Gagal memuat daftar siswa.')}
          onRetry={() => void studentsQuery.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<GraduationCap className="h-8 w-8" />}
          title="Belum ada data siswa"
          description={
            isTeacher && teacherMode === 'mine'
              ? 'Belum ada siswa yang ditetapkan kepada Anda sebagai Guru Pembimbing Utama.'
              : search
                ? 'Tidak ada siswa yang sesuai dengan filter atau pencarian Anda.'
                : 'Daftarkan siswa pertama untuk mulai mengelola penempatan tingkat & guru.'
          }
          action={
            canManage && !search ? (
              <Button
                onClick={() => {
                  setEditingStudentId(null);
                  setDialogOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Daftarkan Siswa
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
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
                {table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {/* Mobile Cards */}
          <div className="space-y-3 lg:hidden">
            {rows.map((student) => (
              <Card key={student.id}>
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        to={`/students/${student.id}`}
                        className="text-base font-semibold text-[var(--foreground)] hover:text-[var(--primary)]"
                      >
                        {student.fullName}
                      </Link>
                      <div className="mt-0.5 text-xs tabular-nums text-[var(--muted-foreground)]">
                        {student.nis ?? 'Tanpa NIS'} · {student.branchCode} · Sekolah:{' '}
                        {student.formalSchoolGrade}
                      </div>
                    </div>
                    <StudentStatusBadge status={student.status} />
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <SakamotoGradePill
                      name={student.activeSakamotoGradeName}
                      colorHex={student.activeSakamotoGradeColorHex}
                    />
                    <BookLanguageBadge language={student.bookLanguage} />
                    <ClassTypeBadge classType={student.classType} />
                  </div>

                  <div className="text-xs text-[var(--muted-foreground)]">
                    Wali:{' '}
                    <Link
                      to={`/parents/${student.parentId}`}
                      className="font-medium text-[var(--foreground)] hover:text-[var(--primary)] hover:underline"
                    >
                      {student.parentName}
                    </Link>{' '}
                    · Guru:{' '}
                    {student.primaryTeacherId &&
                    (student.primaryTeacherNickname ?? student.primaryTeacherName) &&
                    canManage ? (
                      <Link
                        to={buildTeacherQuickLink(
                          student.primaryTeacherId,
                          student.primaryTeacherName ?? student.primaryTeacherNickname,
                        )}
                        className="font-medium text-[var(--foreground)] hover:text-[var(--primary)] hover:underline"
                      >
                        {student.primaryTeacherNickname ?? student.primaryTeacherName}
                      </Link>
                    ) : (
                      (student.primaryTeacherNickname ??
                      student.primaryTeacherName ??
                      'Belum ditetapkan')
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button variant="secondary" size="sm" className="min-h-[44px] flex-1" asChild>
                      <Link to={`/students/${student.id}`}>Lihat Detail</Link>
                    </Button>
                    {canManage && !student.deletedAt && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="min-h-[44px]"
                        onClick={() => {
                          setEditingStudentId(student.id);
                          setDialogOpen(true);
                        }}
                      >
                        Edit
                      </Button>
                    )}
                    {canManage && student.deletedAt && (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="min-h-[44px]"
                        onClick={() => void restoreMutation.mutateAsync(student.id)}
                      >
                        Pulihkan
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
              <span className="tabular-nums">
                Halaman {meta.page} dari {meta.totalPages} ({meta.total} siswa)
              </span>
              <div className="flex gap-2">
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
        <StudentFormDialog
          open={dialogOpen}
          onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) setEditingStudentId(null);
          }}
          editingStudent={editingStudentId ? (editingStudentQuery.data ?? null) : null}
          branches={branchesQuery.data ?? []}
          grades={gradesQuery.data ?? []}
          parents={parentsQuery.data?.data ?? []}
          teachers={teachersQuery.data?.data ?? []}
          lockedBranchId={showBranchFilter ? null : (effectiveUser?.branchId ?? null)}
          isSubmitting={createMutation.isPending || updateMutation.isPending}
          onCreate={async (values) => {
            await createMutation.mutateAsync(values);
          }}
          onUpdate={async (id, values) => {
            await updateMutation.mutateAsync({ id, input: values });
          }}
        />
      )}
    </div>
  );
}
