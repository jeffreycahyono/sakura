import { useEffect, useMemo, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import {
  BOOK_LANGUAGES,
  CLASS_TYPES,
  PARENT_RELATIONSHIPS,
  SCHOOL_LEVELS,
  STUDENT_GENDERS,
  STUDENT_STATUSES,
  createStudentSchema,
  type BranchWithCountsDto,
  type CreateStudentFormInput,
  type CreateStudentInput,
  type CurriculumGradeDto,
  type ParentDto,
  type StudentDetailDto,
  type UpdateStudentFormInput,
  type UserDto,
} from '@sakura/shared';
import {
  Button,
  Combobox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  FileUploadField,
  Input,
  Label,
  Select,
  Switch,
  type ComboboxOption,
} from '@sakura/ui';
import { sakuraApi } from '../../../lib/api';
import { queryKeys } from '../../../lib/query-keys';
import { extractErrorMessage } from '../../organization/view-models';
import {
  getAllowedBookLanguagesForLevel,
  getBookLanguageLabel,
  getClassTypeLabel,
  getEligibleInitialSakamotoGrades,
  getFormalGradesForLevel,
  getGenderLabel,
  getParentRelationshipLabel,
  getStudentStatusLabel,
} from '../view-models';

export interface StudentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingStudent: StudentDetailDto | null;
  branches: BranchWithCountsDto[];
  grades: CurriculumGradeDto[];
  parents: ParentDto[];
  teachers: UserDto[];
  lockedBranchId?: string | null;
  defaultParentId?: string | null;
  isSubmitting: boolean;
  onCreate: (values: CreateStudentInput) => Promise<void>;
  onUpdate: (id: string, values: UpdateStudentFormInput) => Promise<void>;
}

export function StudentFormDialog({
  open,
  onOpenChange,
  editingStudent,
  branches,
  grades,
  parents,
  teachers,
  lockedBranchId = null,
  defaultParentId = null,
  isSubmitting,
  onCreate,
  onUpdate,
}: StudentFormDialogProps) {
  const isEditing = Boolean(editingStudent);
  const [parentMode, setParentMode] = useState<'existing' | 'new'>('existing');
  const [hasSecondInlineGuardian, setHasSecondInlineGuardian] = useState(false);
  const [parentSearch, setParentSearch] = useState('');
  const [debouncedParentSearch, setDebouncedParentSearch] = useState('');
  const [bookSearch, setBookSearch] = useState('');
  const [debouncedBookSearch, setDebouncedBookSearch] = useState('');
  const [showAllGradeBooks, setShowAllGradeBooks] = useState(false);
  const [uptPreviewUrl, setUptPreviewUrl] = useState<string | null>(null);
  const [isUploadingUpt, setIsUploadingUpt] = useState(false);
  const [uptUploadError, setUptUploadError] = useState<string | null>(null);
  const parentOptionCacheRef = useRef<Map<string, ComboboxOption>>(new Map());
  const bookOptionCacheRef = useRef<Map<string, ComboboxOption>>(new Map());

  const defaultBranchId = lockedBranchId ?? branches[0]?.id ?? '';
  const defaultGradeId = grades.find((g) => g.code === 'SD_G1')?.id ?? grades[0]?.id ?? '';

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateStudentFormInput, unknown, CreateStudentInput>({
    resolver: zodResolver(createStudentSchema),
    defaultValues: {
      branchId: defaultBranchId || null,
      parentId: defaultParentId ?? null,
      primaryTeacherId: null,
      nis: '',
      fullName: '',
      nickname: '',
      gender: null,
      birthDate: '',
      formalSchoolName: '',
      schoolLevel: 'SD',
      formalSchoolGrade: 'Grade 1',
      activeSakamotoGradeId: defaultGradeId,
      bookLanguage: 'ID',
      classType: 'REGULAR',
      status: 'ACTIVE',
      joinedDate: '',
      uptTestedAt: '',
      isUptExempt: false,
      uptNotes: '',
      uptWorksheetUrl: '',
      startingBookId: null,
    },
  });

  useEffect(() => {
    if (!open) return;
    setUptUploadError(null);
    setHasSecondInlineGuardian(false);
    setParentSearch('');
    setDebouncedParentSearch('');
    setBookSearch('');
    setDebouncedBookSearch('');
    setShowAllGradeBooks(false);

    if (editingStudent) {
      setParentMode('existing');
      setUptPreviewUrl(editingStudent.uptWorksheetSignedUrl ?? null);
      reset({
        branchId: editingStudent.branchId,
        parentId: editingStudent.parentId,
        primaryTeacherId: editingStudent.primaryTeacherId ?? null,
        nis: editingStudent.nis ?? '',
        fullName: editingStudent.fullName,
        nickname: editingStudent.nickname ?? '',
        gender: editingStudent.gender ?? null,
        birthDate: editingStudent.birthDate ?? '',
        formalSchoolName: editingStudent.formalSchoolName ?? '',
        schoolLevel: editingStudent.schoolLevel,
        formalSchoolGrade: editingStudent.formalSchoolGrade as CreateStudentFormInput['formalSchoolGrade'],
        activeSakamotoGradeId: editingStudent.activeSakamotoGradeId,
        bookLanguage: editingStudent.bookLanguage,
        classType: editingStudent.classType,
        status: editingStudent.status,
        joinedDate: editingStudent.joinedDate,
        uptTestedAt: editingStudent.uptTestedAt ?? '',
        isUptExempt: editingStudent.isUptExempt,
        uptNotes: editingStudent.uptNotes ?? '',
        uptWorksheetUrl: editingStudent.uptWorksheetUrl ?? '',
        startingBookId: editingStudent.startingBookId ?? null,
      });
    } else {
      setParentMode(defaultParentId || parents.length > 0 ? 'existing' : 'new');
      setUptPreviewUrl(null);
      reset({
        branchId: lockedBranchId ?? branches[0]?.id ?? null,
        parentId: defaultParentId ?? null,
        newParent:
          !defaultParentId && parents.length === 0
            ? {
                familyLabel: '',
                phoneSecondary: '',
                address: '',
                notes: '',
                members: [
                  {
                    fullName: '',
                    phoneWhatsapp: '',
                    email: '',
                    relationship: 'MOTHER',
                    isPrimaryContact: true,
                    receiveWaNotifications: true,
                    isActive: true,
                  },
                ],
              }
            : undefined,
        primaryTeacherId: null,
        nis: '',
        fullName: '',
        nickname: '',
        gender: null,
        birthDate: '',
        formalSchoolName: '',
        schoolLevel: 'SD',
        formalSchoolGrade: 'Grade 1',
        activeSakamotoGradeId: defaultGradeId,
        bookLanguage: 'ID',
        classType: 'REGULAR',
        status: 'ACTIVE',
        joinedDate: '',
        uptTestedAt: '',
        isUptExempt: false,
        uptNotes: '',
        uptWorksheetUrl: '',
        startingBookId: null,
      });
    }
  }, [
    open,
    editingStudent,
    lockedBranchId,
    defaultParentId,
    branches,
    grades,
    defaultGradeId,
    parents.length,
    reset,
  ]);

  const watchedBranchId = watch('branchId');
  const selectedBranchId =
    (typeof watchedBranchId === 'string' && watchedBranchId) ||
    lockedBranchId ||
    editingStudent?.branchId ||
    '';
  const watchedParentId = watch('parentId');
  const selectedParentId =
    typeof watchedParentId === 'string' && watchedParentId.length > 0 ? watchedParentId : null;
  const watchedTeacherId = watch('primaryTeacherId');
  const selectedTeacherId =
    typeof watchedTeacherId === 'string' && watchedTeacherId.length > 0 ? watchedTeacherId : null;
  const schoolLevel = watch('schoolLevel');
  const formalSchoolGrade = watch('formalSchoolGrade');
  const bookLanguage = watch('bookLanguage');
  const activeSakamotoGradeId = watch('activeSakamotoGradeId');
  const isUptExempt = watch('isUptExempt') ?? false;
  const watchedUptWorksheetUrl = watch('uptWorksheetUrl');
  const uptWorksheetUrl = typeof watchedUptWorksheetUrl === 'string' ? watchedUptWorksheetUrl : '';
  const watchedStartingBookId = watch('startingBookId');
  const selectedStartingBookId =
    typeof watchedStartingBookId === 'string' && watchedStartingBookId.length > 0
      ? watchedStartingBookId
      : null;

  useEffect(() => {
    const trimmed = bookSearch.trim();
    if (!trimmed) {
      setDebouncedBookSearch('');
      return;
    }
    const timer = window.setTimeout(() => {
      setDebouncedBookSearch(trimmed);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [bookSearch]);

  const startingBookQuery = useQuery({
    queryKey: queryKeys.curriculum.books({
      page: 1,
      pageSize: 30,
      isActive: true,
      ...(!showAllGradeBooks && activeSakamotoGradeId
        ? { curriculumGradeId: activeSakamotoGradeId }
        : {}),
      ...(!showAllGradeBooks && bookLanguage ? { bookLanguage } : {}),
      ...(debouncedBookSearch ? { search: debouncedBookSearch } : {}),
    }),
    queryFn: () =>
      sakuraApi.curriculum.listBooks({
        page: 1,
        pageSize: 30,
        isActive: true,
        ...(!showAllGradeBooks && activeSakamotoGradeId
          ? { curriculumGradeId: activeSakamotoGradeId }
          : {}),
        ...(!showAllGradeBooks && bookLanguage ? { bookLanguage } : {}),
        ...(debouncedBookSearch ? { search: debouncedBookSearch } : {}),
      }),
    enabled: open,
  });

  const bookOptions = useMemo<ComboboxOption[]>(() => {
    const opts = (startingBookQuery.data?.data ?? []).map((b) => ({
      value: b.id,
      label: `${b.bookCode} — ${b.title}`,
      badges: [
        b.curriculumGradeName,
        b.bookLanguage,
        b.isStarBook ? 'Buku Bintang' : b.subjectPrefix,
      ],
      searchText: `${b.bookCode} ${b.title} ${b.subjectPrefix}`,
    }));
    for (const opt of opts) {
      bookOptionCacheRef.current.set(opt.value, opt);
    }
    return opts;
  }, [startingBookQuery.data]);

  const selectedBookOption = useMemo<ComboboxOption | null>(() => {
    if (!selectedStartingBookId) return null;
    const fromList = bookOptions.find((o) => o.value === selectedStartingBookId);
    if (fromList) return fromList;
    const cached = bookOptionCacheRef.current.get(selectedStartingBookId);
    if (cached) return cached;
    if (editingStudent && editingStudent.startingBookId === selectedStartingBookId) {
      return {
        value: editingStudent.startingBookId,
        label: editingStudent.startingBookCode
          ? `${editingStudent.startingBookCode} — ${editingStudent.startingBookTitle ?? ''}`.trim()
          : editingStudent.startingBookId,
      };
    }
    return null;
  }, [selectedStartingBookId, bookOptions, editingStudent]);

  useEffect(() => {
    const trimmed = parentSearch.trim();
    if (!trimmed) {
      setDebouncedParentSearch('');
      return;
    }
    const timer = window.setTimeout(() => {
      setDebouncedParentSearch(trimmed);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [parentSearch]);

  const parentSearchQuery = useQuery({
    queryKey: queryKeys.parents.list({
      page: 1,
      pageSize: 25,
      ...(selectedBranchId ? { branchId: selectedBranchId } : {}),
      ...(debouncedParentSearch ? { search: debouncedParentSearch } : {}),
    }),
    queryFn: () =>
      sakuraApi.parents.list({
        page: 1,
        pageSize: 25,
        ...(selectedBranchId ? { branchId: selectedBranchId } : {}),
        ...(debouncedParentSearch ? { search: debouncedParentSearch } : {}),
      }),
    enabled: open && (parentMode === 'existing' || isEditing),
  });

  const formalGradeOptions = useMemo(
    () => getFormalGradesForLevel(schoolLevel),
    [schoolLevel],
  );
  const languageOptions = useMemo(
    () => getAllowedBookLanguagesForLevel(schoolLevel),
    [schoolLevel],
  );
  const sakamotoGradeOptions = useMemo(() => {
    if (isEditing) return grades;
    return getEligibleInitialSakamotoGrades(grades, formalSchoolGrade);
  }, [grades, formalSchoolGrade, isEditing]);

  const filteredParents = useMemo(
    () =>
      selectedBranchId
        ? parents.filter((p) => p.branchId === selectedBranchId)
        : parents,
    [parents, selectedBranchId],
  );

  const toParentOption = (p: ParentDto): ComboboxOption => {
    const badges = [`${p.membersCount} wali`];
    if (p.childrenCount > 0) {
      badges.push(`${p.childrenCount} anak`);
    }
    const childNames =
      p.children.length > 0
        ? `Anak: ${p.children.map((c) => c.fullName).join(', ')}`
        : 'Belum ada anak terdaftar';
    const description = [p.primaryMember.phoneWhatsapp, childNames].filter(Boolean).join(' · ');
    return {
      value: p.id,
      label: p.displayName,
      badges,
      description,
      searchText: [
        p.primaryMember.fullName,
        p.primaryMember.phoneWhatsapp ?? '',
        ...p.children.map((c) => c.fullName),
      ].join(' '),
    };
  };

  const activeParentRecords = useMemo(() => {
    if (parentSearchQuery.data?.data) {
      return parentSearchQuery.data.data;
    }
    return debouncedParentSearch ? [] : filteredParents;
  }, [parentSearchQuery.data, debouncedParentSearch, filteredParents]);

  const parentOptions = useMemo(() => {
    const opts = activeParentRecords.map(toParentOption);
    for (const opt of opts) {
      parentOptionCacheRef.current.set(opt.value, opt);
    }
    return opts;
  }, [activeParentRecords]);

  const selectedParentOption = useMemo<ComboboxOption | null>(() => {
    if (!selectedParentId) return null;
    const fromActive = parentOptions.find((o) => o.value === selectedParentId);
    if (fromActive) return fromActive;
    const fromProp = parents.find((p) => p.id === selectedParentId);
    if (fromProp) {
      const opt = toParentOption(fromProp);
      parentOptionCacheRef.current.set(opt.value, opt);
      return opt;
    }
    const cached = parentOptionCacheRef.current.get(selectedParentId);
    if (cached) return cached;
    if (editingStudent && editingStudent.parentId === selectedParentId) {
      const primaryPhone =
        editingStudent.parent.members.find((m) => m.isPrimaryContact)?.phoneWhatsapp ??
        editingStudent.parent.members[0]?.phoneWhatsapp ??
        editingStudent.parentPhoneWhatsapp;
      return {
        value: editingStudent.parentId,
        label: editingStudent.parent.displayName || editingStudent.parentName,
        badges: [`${editingStudent.parent.members.length || editingStudent.parentMembersCount} wali`],
        description: primaryPhone ?? undefined,
      };
    }
    return null;
  }, [selectedParentId, parentOptions, parents, editingStudent]);

  const filteredTeachers = useMemo(
    () =>
      teachers.filter(
        (t) =>
          t.role === 'TEACHER' &&
          t.isActive &&
          (!selectedBranchId || t.branchId === selectedBranchId),
      ),
    [teachers, selectedBranchId],
  );

  const teacherOptions = useMemo<ComboboxOption[]>(
    () =>
      filteredTeachers.map((t) => {
        const displayName = t.nickname ?? t.fullName;
        const details = [
          t.nickname && t.fullName !== t.nickname ? t.fullName : null,
          t.teacherSpecialization,
        ].filter(Boolean);
        return {
          value: t.id,
          label: displayName,
          description: details.length > 0 ? details.join(' · ') : undefined,
          searchText: `${t.fullName} ${t.nickname ?? ''} ${t.teacherSpecialization ?? ''}`,
        };
      }),
    [filteredTeachers],
  );

  // Keep dependent selects consistent when school level changes
  useEffect(() => {
    if (!open) return;
    if (!formalGradeOptions.includes(formalSchoolGrade)) {
      const nextFormal = formalGradeOptions[0];
      if (nextFormal) {
        setValue('formalSchoolGrade', nextFormal);
      }
    }
    if (bookLanguage && !languageOptions.includes(bookLanguage)) {
      setValue('bookLanguage', schoolLevel === 'TK' ? 'BILINGUAL' : 'ID');
    }
  }, [open, schoolLevel, formalGradeOptions, formalSchoolGrade, languageOptions, bookLanguage, setValue]);

  // Keep initial Sakamoto grade >= formal grade (RB-REG-04)
  useEffect(() => {
    if (!open || isEditing) return;
    if (
      sakamotoGradeOptions.length > 0 &&
      !sakamotoGradeOptions.some((g) => g.id === activeSakamotoGradeId)
    ) {
      setValue('activeSakamotoGradeId', sakamotoGradeOptions[0]!.id);
    }
  }, [open, isEditing, sakamotoGradeOptions, activeSakamotoGradeId, setValue]);

  const handleParentModeSwitch = (mode: 'existing' | 'new') => {
    setParentMode(mode);
    setParentSearch('');
    setDebouncedParentSearch('');
    if (mode === 'existing') {
      setHasSecondInlineGuardian(false);
      setValue('newParent', undefined);
      setValue('parentId', defaultParentId ?? null);
    } else {
      setHasSecondInlineGuardian(false);
      setValue('parentId', null);
      setValue('newParent', {
        familyLabel: '',
        phoneSecondary: '',
        address: '',
        notes: '',
        members: [
          {
            fullName: '',
            phoneWhatsapp: '',
            email: '',
            relationship: 'MOTHER',
            isPrimaryContact: true,
            receiveWaNotifications: true,
            isActive: true,
          },
        ],
      });
    }
  };

  const handleUploadUptWorksheet = async (file: File) => {
    setUptUploadError(null);
    setIsUploadingUpt(true);
    try {
      const result = await sakuraApi.storage.upload({
        file,
        category: 'UPT_WORKSHEET',
        branchId: selectedBranchId || null,
      });
      setValue('uptWorksheetUrl', result.objectKey, { shouldValidate: true });
      setUptPreviewUrl(result.signedUrl);
      toast.success('Lembar kerja UPT berhasil diunggah.');
    } catch (err) {
      const msg = extractErrorMessage(err, 'Gagal mengunggah lembar kerja UPT.');
      setUptUploadError(msg);
      toast.error(msg);
    } finally {
      setIsUploadingUpt(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Data Siswa' : 'Daftarkan Siswa Baru'}</DialogTitle>
          <DialogDescription>
            Pisahkan kelas sekolah formal dari tingkat kurikulum Sakamoto (RB-REG-05). Saat
            pendaftaran awal, tingkat Sakamoto tidak boleh lebih rendah dari kelas formal
            (RB-REG-04).
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(async (values) => {
            if (isEditing && editingStudent) {
              await onUpdate(editingStudent.id, {
                parentId: values.parentId ?? undefined,
                primaryTeacherId: values.primaryTeacherId ?? null,
                nis: values.nis ?? null,
                fullName: values.fullName,
                nickname: values.nickname ?? null,
                gender: values.gender ?? null,
                birthDate: values.birthDate ?? null,
                formalSchoolName: values.formalSchoolName ?? null,
                schoolLevel: values.schoolLevel,
                formalSchoolGrade: values.formalSchoolGrade,
                activeSakamotoGradeId: values.activeSakamotoGradeId,
                bookLanguage: values.bookLanguage,
                classType: values.classType,
                status: values.status,
                joinedDate: values.joinedDate ?? editingStudent.joinedDate,
                uptTestedAt: values.uptTestedAt ?? null,
                isUptExempt: values.isUptExempt,
                uptNotes: values.uptNotes ?? null,
                uptWorksheetUrl: values.uptWorksheetUrl ?? null,
                startingBookId: values.startingBookId ?? null,
              });
            } else {
              await onCreate(values);
            }
          })}
          className="space-y-5"
        >
          {/* Branch & Parent Section */}
          <section className="space-y-3 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/30 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">Cabang &amp; Orang Tua / Wali</h3>
              {!isEditing && (
                <div className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => handleParentModeSwitch('existing')}
                    className={`min-h-[32px] rounded-[var(--radius-sm)] px-2.5 font-medium transition-colors ${
                      parentMode === 'existing'
                        ? 'bg-[var(--primary)] text-white'
                        : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                    }`}
                  >
                    Wali Terdaftar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleParentModeSwitch('new')}
                    className={`min-h-[32px] rounded-[var(--radius-sm)] px-2.5 font-medium transition-colors ${
                      parentMode === 'new'
                        ? 'bg-[var(--primary)] text-white'
                        : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                    }`}
                  >
                    Wali Baru
                  </button>
                </div>
              )}
            </div>

            {!isEditing && !lockedBranchId && (
              <div className="space-y-1.5">
                <Label htmlFor="student-branch">Cabang Siswa *</Label>
                <Select
                  id="student-branch"
                  {...register('branchId')}
                  onChange={(e) => {
                    setValue('branchId', e.target.value || null);
                    setValue('primaryTeacherId', null);
                    if (parentMode === 'existing') {
                      setValue('parentId', null);
                    }
                  }}
                >
                  <option value="">Pilih cabang...</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.code} — {b.name}
                    </option>
                  ))}
                </Select>
              </div>
            )}

            {parentMode === 'existing' || isEditing ? (
              <div className="space-y-1.5">
                <Label htmlFor="student-parent">Orang Tua / Wali *</Label>
                <Combobox
                  id="student-parent"
                  value={selectedParentId}
                  onValueChange={(nextId) => {
                    setValue('parentId', nextId, { shouldValidate: true, shouldDirty: true });
                  }}
                  options={parentOptions}
                  selectedOption={selectedParentOption}
                  placeholder="Cari & pilih keluarga..."
                  searchPlaceholder="Cari nama keluarga, wali, WA, atau anak..."
                  searchValue={parentSearch}
                  onSearchChange={setParentSearch}
                  shouldFilter={false}
                  isLoading={parentSearchQuery.isFetching}
                  emptyTitle="Tidak ada keluarga atau wali yang cocok."
                  emptyAction={
                    !isEditing ? (
                      <Button
                        type="button"
                        variant="soft"
                        size="sm"
                        onClick={() => handleParentModeSwitch('new')}
                      >
                        + Daftarkan sebagai Wali Baru
                      </Button>
                    ) : undefined
                  }
                />
                {errors.parentId && (
                  <p className="text-xs text-[var(--destructive)]">{errors.parentId.message}</p>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="space-y-1">
                  <Label htmlFor="new-parent-family">Nama Keluarga (Opsional)</Label>
                  <Input
                    id="new-parent-family"
                    placeholder="Contoh: Keluarga Santoso"
                    {...register('newParent.familyLabel')}
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] p-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor="new-m0-name">Nama Wali 1 (Utama) *</Label>
                    <Input
                      id="new-m0-name"
                      placeholder="Contoh: Ibu Sari"
                      {...register('newParent.members.0.fullName')}
                    />
                    {errors.newParent?.members?.[0]?.fullName && (
                      <p className="text-xs text-[var(--destructive)]">
                        {errors.newParent.members[0].fullName.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="new-m0-rel">Hubungan</Label>
                    <Select id="new-m0-rel" {...register('newParent.members.0.relationship')}>
                      {PARENT_RELATIONSHIPS.map((rel) => (
                        <option key={rel} value={rel}>
                          {getParentRelationshipLabel(rel)}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="new-m0-wa">No. WhatsApp OTP *</Label>
                    <Input
                      id="new-m0-wa"
                      className="tabular-nums"
                      placeholder="081234567890"
                      {...register('newParent.members.0.phoneWhatsapp')}
                    />
                    {errors.newParent?.members?.[0]?.phoneWhatsapp && (
                      <p className="text-xs text-[var(--destructive)]">
                        {errors.newParent.members[0].phoneWhatsapp.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="new-m0-email">Email Google (Opsional)</Label>
                    <Input
                      id="new-m0-email"
                      type="email"
                      placeholder="ibu@gmail.com"
                      {...register('newParent.members.0.email')}
                    />
                  </div>
                </div>

                {hasSecondInlineGuardian ? (
                  <div className="grid grid-cols-1 gap-3 rounded-[var(--radius-sm)] border border-dashed border-[var(--border)] bg-[var(--surface)] p-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label htmlFor="new-m1-name">Nama Wali 2 *</Label>
                      <Input
                        id="new-m1-name"
                        placeholder="Contoh: Budi Santoso"
                        {...register('newParent.members.1.fullName')}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="new-m1-rel">Hubungan</Label>
                      <Select id="new-m1-rel" {...register('newParent.members.1.relationship')}>
                        {PARENT_RELATIONSHIPS.map((rel) => (
                          <option key={rel} value={rel}>
                            {getParentRelationshipLabel(rel)}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="new-m1-wa">No. WhatsApp OTP *</Label>
                      <Input
                        id="new-m1-wa"
                        className="tabular-nums"
                        placeholder="081234567891"
                        {...register('newParent.members.1.phoneWhatsapp')}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="new-m1-email">Email Google (Opsional)</Label>
                      <Input
                        id="new-m1-email"
                        type="email"
                        placeholder="ayah@gmail.com"
                        {...register('newParent.members.1.email')}
                      />
                    </div>
                    <div className="sm:col-span-2 flex justify-end">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-xs text-[var(--destructive)]"
                        onClick={() => {
                          setHasSecondInlineGuardian(false);
                          const first = watch('newParent.members.0');
                          setValue('newParent.members', [
                            first ?? {
                              fullName: '',
                              phoneWhatsapp: '',
                              email: '',
                              relationship: 'MOTHER',
                              isPrimaryContact: true,
                              receiveWaNotifications: true,
                              isActive: true,
                            },
                          ]);
                        }}
                      >
                        Hapus Wali Kedua
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="w-full border-dashed"
                    onClick={() => {
                      setHasSecondInlineGuardian(true);
                      setValue('newParent.members.1', {
                        fullName: '',
                        phoneWhatsapp: '',
                        email: '',
                        relationship: 'FATHER',
                        isPrimaryContact: false,
                        receiveWaNotifications: true,
                        isActive: true,
                      });
                    }}
                  >
                    + Tambah Akun Login Wali Kedua (Ayah / Ibu)
                  </Button>
                )}
              </div>
            )}
          </section>

          {/* Student Identity */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold">Identitas Siswa</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="student-full-name">Nama Lengkap Siswa *</Label>
                <Input
                  id="student-full-name"
                  placeholder="Contoh: Ananda Putri Santoso"
                  {...register('fullName')}
                />
                {errors.fullName && (
                  <p className="text-xs text-[var(--destructive)]">{errors.fullName.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="student-nickname">Nama Panggilan</Label>
                <Input id="student-nickname" placeholder="Contoh: Putri" {...register('nickname')} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="student-nis">NIS Sakamoto Pusat</Label>
                <Input
                  id="student-nis"
                  className="tabular-nums"
                  placeholder="Contoh: SS000000001"
                  {...register('nis')}
                />
                {errors.nis && (
                  <p className="text-xs text-[var(--destructive)]">{errors.nis.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="student-gender">Jenis Kelamin</Label>
                <Select id="student-gender" {...register('gender')}>
                  <option value="">Tidak dipilih</option>
                  {STUDENT_GENDERS.map((g) => (
                    <option key={g} value={g}>
                      {getGenderLabel(g)}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="student-birth-date">Tanggal Lahir</Label>
                <Input id="student-birth-date" type="date" {...register('birthDate')} />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="student-school-name">Asal Sekolah Formal</Label>
                <Input
                  id="student-school-name"
                  placeholder="Contoh: SD Harapan Bangsa"
                  {...register('formalSchoolName')}
                />
              </div>
            </div>
          </section>

          {/* Academic Placement */}
          <section className="space-y-3 rounded-[var(--radius-sm)] border border-[var(--border)] p-4">
            <h3 className="text-sm font-semibold">Penempatan Kurikulum &amp; Program</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="student-level">Jenjang Pendidikan *</Label>
                <Select id="student-level" {...register('schoolLevel')}>
                  {SCHOOL_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="student-formal-grade">Kelas Sekolah Formal *</Label>
                <Select id="student-formal-grade" {...register('formalSchoolGrade')}>
                  {formalGradeOptions.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </Select>
                {errors.formalSchoolGrade && (
                  <p className="text-xs text-[var(--destructive)]">
                    {errors.formalSchoolGrade.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="student-sakamoto-grade">Tingkat Kurikulum Sakamoto *</Label>
                <Select id="student-sakamoto-grade" {...register('activeSakamotoGradeId')}>
                  {sakamotoGradeOptions.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name} {g.coverColorName ? `(${g.coverColorName})` : ''}
                    </option>
                  ))}
                </Select>
                {!isEditing && (
                  <p className="text-[11px] text-[var(--muted-foreground)]">
                    Opsi lebih rendah dari {formalSchoolGrade} disembunyikan sesuai RB-REG-04.
                  </p>
                )}
                {errors.activeSakamotoGradeId && (
                  <p className="text-xs text-[var(--destructive)]">
                    {errors.activeSakamotoGradeId.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="student-teacher">Guru Pembimbing Utama</Label>
                <Combobox
                  id="student-teacher"
                  value={selectedTeacherId}
                  onValueChange={(nextId) => {
                    setValue('primaryTeacherId', nextId, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                  }}
                  options={teacherOptions}
                  placeholder="Belum ditetapkan"
                  searchPlaceholder="Cari nama guru atau spesialisasi..."
                  allowClear
                  clearLabel="Kosongkan guru pembimbing"
                  emptyTitle="Tidak ada guru yang cocok di cabang ini."
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="student-lang">Versi Bahasa Buku *</Label>
                <Select id="student-lang" {...register('bookLanguage')}>
                  {BOOK_LANGUAGES.filter((l) => languageOptions.includes(l)).map((l) => (
                    <option key={l} value={l}>
                      {getBookLanguageLabel(l)}
                    </option>
                  ))}
                </Select>
                {errors.bookLanguage && (
                  <p className="text-xs text-[var(--destructive)]">{errors.bookLanguage.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="student-class-type">Tipe Kelas *</Label>
                <Select id="student-class-type" {...register('classType')}>
                  {CLASS_TYPES.map((ct) => (
                    <option key={ct} value={ct}>
                      {getClassTypeLabel(ct)}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="student-status">Status Keanggotaan *</Label>
                <Select id="student-status" {...register('status')}>
                  {STUDENT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {getStudentStatusLabel(st)}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="student-joined-date">Tanggal Bergabung</Label>
                <Input id="student-joined-date" type="date" {...register('joinedDate')} />
              </div>
            </div>
          </section>

          {/* UPT Placement Section */}
          <section className="space-y-3 rounded-[var(--radius-sm)] border border-[var(--border)] p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold">Ujian Penempatan Tingkat (UPT)</h3>
                <p className="text-xs text-[var(--muted-foreground)]">
                  Siswa TK atau siswa dengan konsep dasar lemah dapat dibebaskan dari UPT
                  (RB-REG-02).
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[var(--muted-foreground)]">Bebas UPT</span>
                <Switch
                  checked={isUptExempt}
                  onCheckedChange={(checked) => {
                    setValue('isUptExempt', checked);
                    if (checked) {
                      setValue('uptTestedAt', '');
                    }
                  }}
                  aria-label="Bebas UPT"
                />
              </div>
            </div>

            {!isUptExempt && (
              <div className="space-y-1.5">
                <Label htmlFor="student-upt-date">Tanggal Pelaksanaan UPT</Label>
                <Input id="student-upt-date" type="date" {...register('uptTestedAt')} />
                {errors.uptTestedAt && (
                  <p className="text-xs text-[var(--destructive)]">{errors.uptTestedAt.message}</p>
                )}
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label htmlFor="student-starting-book">Buku Mulai Awal (Hasil UPT)</Label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-[var(--muted-foreground)]">
                  <input
                    type="checkbox"
                    checked={showAllGradeBooks}
                    onChange={(e) => setShowAllGradeBooks(e.target.checked)}
                  />
                  Tampilkan semua tingkat &amp; bahasa
                </label>
              </div>
              <Combobox
                id="student-starting-book"
                value={selectedStartingBookId}
                onValueChange={(nextId) => {
                  setValue('startingBookId', nextId, { shouldValidate: true, shouldDirty: true });
                }}
                options={bookOptions}
                selectedOption={selectedBookOption}
                placeholder="Pilih buku awal siswa..."
                searchPlaceholder="Cari kode buku atau judul (mis. WHN-01, FB-1)..."
                searchValue={bookSearch}
                onSearchChange={setBookSearch}
                shouldFilter={false}
                isLoading={startingBookQuery.isFetching}
                allowClear
                clearLabel="Kosongkan buku mulai"
                emptyTitle="Belum ada buku aktif pada filter ini."
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="student-upt-notes">Catatan Diagnosis UPT (Internal)</Label>
              <textarea
                id="student-upt-notes"
                rows={2}
                placeholder="Ringkasan penguasaan konsep awal & rekomendasi buku mulai"
                className="w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                {...register('uptNotes')}
              />
            </div>

            <FileUploadField
              id="student-upt-worksheet"
              label="Pindaian Lembar Kerja UPT (PDF / Gambar)"
              hint="Maks. 10 MB — disimpan privat di IDrive e2 S3."
              kind="document"
              accept="application/pdf,image/png,image/jpeg,image/webp"
              value={uptWorksheetUrl}
              previewUrl={uptPreviewUrl}
              isUploading={isUploadingUpt}
              error={uptUploadError}
              onSelectFile={handleUploadUptWorksheet}
              onRemove={() => {
                setValue('uptWorksheetUrl', '');
                setUptPreviewUrl(null);
              }}
            />
          </section>

          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting || isUploadingUpt}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting || isUploadingUpt}>
              {isSubmitting
                ? 'Menyimpan...'
                : isEditing
                  ? 'Simpan Perubahan'
                  : 'Daftarkan Siswa'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
