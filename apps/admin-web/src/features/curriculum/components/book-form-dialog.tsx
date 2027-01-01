import { useEffect, useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  BOOK_LANGUAGES,
  createBookSchema,
  getAllowedBookCategoriesForLevel,
  getDefaultBookCategoryForLevel,
  parseBookCodeParts,
  type BookDto,
  type CreateBookFormInput,
  type CreateBookInput,
  type CurriculumGradeDto,
  type UpdateBookFormInput,
} from '@sakura/shared';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Select,
  Switch,
} from '@sakura/ui';
import { getBookCategoryLabel, getBookLanguageShortLabel } from '../view-models';

export interface BookFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingBook: BookDto | null;
  grades: CurriculumGradeDto[];
  defaultGradeId?: string | null;
  isSubmitting: boolean;
  onCreate: (values: CreateBookInput) => Promise<void>;
  onUpdate: (id: string, values: UpdateBookFormInput) => Promise<void>;
}

export function BookFormDialog({
  open,
  onOpenChange,
  editingBook,
  grades,
  defaultGradeId = null,
  isSubmitting,
  onCreate,
  onUpdate,
}: BookFormDialogProps) {
  const isEditing = Boolean(editingBook);

  const initialGrade = useMemo(() => {
    if (editingBook) {
      return grades.find((g) => g.id === editingBook.curriculumGradeId) ?? grades[0];
    }
    return (
      grades.find((g) => g.id === defaultGradeId) ??
      grades.find((g) => g.code === 'SD_G1') ??
      grades[0]
    );
  }, [editingBook, grades, defaultGradeId]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateBookFormInput, unknown, CreateBookInput>({
    resolver: zodResolver(createBookSchema),
    defaultValues: {
      curriculumGradeId: initialGrade?.id ?? '',
      schoolLevel: initialGrade?.schoolLevel ?? 'SD',
      bookLanguage: initialGrade?.schoolLevel === 'TK' ? 'BILINGUAL' : 'ID',
      bookCode: '',
      subjectPrefix: '',
      serialNumber: null,
      title: '',
      category: initialGrade ? getDefaultBookCategoryForLevel(initialGrade.schoolLevel) : 'REGULAR',
      isStarBook: false,
      hasEhbTest: (initialGrade?.schoolLevel ?? 'SD') !== 'TK',
      totalPages: null,
      sequenceOrder: 1,
      notes: '',
      isActive: true,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editingBook) {
      reset({
        curriculumGradeId: editingBook.curriculumGradeId,
        schoolLevel: editingBook.schoolLevel,
        bookLanguage: editingBook.bookLanguage,
        bookCode: editingBook.bookCode,
        subjectPrefix: editingBook.subjectPrefix,
        serialNumber: editingBook.serialNumber,
        title: editingBook.title,
        category: editingBook.category,
        isStarBook: editingBook.isStarBook,
        hasEhbTest: editingBook.hasEhbTest,
        totalPages: editingBook.totalPages,
        sequenceOrder: editingBook.sequenceOrder,
        notes: editingBook.notes ?? '',
        isActive: editingBook.isActive,
      });
    } else {
      const level = initialGrade?.schoolLevel ?? 'SD';
      reset({
        curriculumGradeId: initialGrade?.id ?? '',
        schoolLevel: level,
        bookLanguage: level === 'TK' ? 'BILINGUAL' : 'ID',
        bookCode: '',
        subjectPrefix: '',
        serialNumber: null,
        title: '',
        category: getDefaultBookCategoryForLevel(level),
        isStarBook: false,
        hasEhbTest: level !== 'TK',
        totalPages: null,
        sequenceOrder: 1,
        notes: '',
        isActive: true,
      });
    }
  }, [open, editingBook, initialGrade, reset]);

  const selectedGradeId = watch('curriculumGradeId');
  const selectedGrade = useMemo(
    () => grades.find((g) => g.id === selectedGradeId) ?? initialGrade,
    [grades, selectedGradeId, initialGrade],
  );
  const schoolLevel = selectedGrade?.schoolLevel ?? watch('schoolLevel');
  const category = watch('category');
  const bookCode = watch('bookCode');
  const hasEhbTest = watch('hasEhbTest') ?? false;
  const isActive = watch('isActive') ?? true;

  const allowedCategories = useMemo(
    () => getAllowedBookCategoriesForLevel(schoolLevel),
    [schoolLevel],
  );

  useEffect(() => {
    if (!open || !selectedGrade) return;
    setValue('schoolLevel', selectedGrade.schoolLevel);
    if (!allowedCategories.includes(category)) {
      const nextCat = getDefaultBookCategoryForLevel(selectedGrade.schoolLevel);
      setValue('category', nextCat);
      setValue('isStarBook', nextCat === 'STAR_BOOK');
    }
    if (selectedGrade.schoolLevel === 'TK') {
      setValue('hasEhbTest', false);
    }
  }, [open, selectedGrade, allowedCategories, category, setValue]);

  const handleBookCodeBlur = () => {
    if (!bookCode || typeof bookCode !== 'string') return;
    const parts = parseBookCodeParts(bookCode);
    setValue('subjectPrefix', parts.subjectPrefix);
    setValue('serialNumber', parts.serialNumber);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Buku Kurikulum' : 'Tambah Buku Baru'}</DialogTitle>
          <DialogDescription>
            Buku dibedakan berdasarkan kombinasi <strong>Tingkat + Bahasa + Kode Buku</strong>{' '}
            (sesuai sheet MASTER BUKU). Buku TK tidak memiliki tes EHB (RB-EVA-04).
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={handleSubmit(async (values) => {
            if (isEditing && editingBook) {
              await onUpdate(editingBook.id, {
                curriculumGradeId: values.curriculumGradeId,
                bookLanguage: values.bookLanguage,
                bookCode: values.bookCode,
                subjectPrefix: values.subjectPrefix,
                serialNumber: values.serialNumber,
                title: values.title,
                category: values.category,
                isStarBook: values.category === 'STAR_BOOK',
                hasEhbTest: values.hasEhbTest,
                totalPages: values.totalPages,
                sequenceOrder: values.sequenceOrder,
                notes: values.notes,
                isActive: values.isActive,
              });
            } else {
              await onCreate({
                ...values,
                isStarBook: values.category === 'STAR_BOOK',
              });
            }
          })}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="book-grade">Tingkat *</Label>
              <Select id="book-grade" {...register('curriculumGradeId')}>
                {grades.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.schoolLevel})
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="book-language">Bahasa *</Label>
              <Select id="book-language" {...register('bookLanguage')}>
                {BOOK_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {getBookLanguageShortLabel(lang)}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="book-category">Kategori *</Label>
              <Select
                id="book-category"
                {...register('category')}
                onChange={(e) => {
                  const val = e.target.value as CreateBookFormInput['category'];
                  setValue('category', val);
                  setValue('isStarBook', val === 'STAR_BOOK');
                }}
              >
                {allowedCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {getBookCategoryLabel(cat)}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="book-code">Kode Buku *</Label>
              <Input
                id="book-code"
                placeholder="WHN-01"
                className="uppercase tabular-nums"
                {...register('bookCode', { onBlur: handleBookCodeBlur })}
              />
              {errors.bookCode && (
                <p className="text-xs text-[var(--destructive)]">{errors.bookCode.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="book-prefix">Prefiks</Label>
              <Input
                id="book-prefix"
                placeholder="WHN"
                className="uppercase"
                {...register('subjectPrefix')}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="book-serial">Nomor Seri</Label>
              <Input
                id="book-serial"
                type="number"
                min={0}
                placeholder="1"
                className="tabular-nums"
                {...register('serialNumber')}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="book-title">Judul Resmi Buku *</Label>
            <Input
              id="book-title"
              placeholder="Contoh: Whole Numbers"
              {...register('title')}
            />
            {errors.title && (
              <p className="text-xs text-[var(--destructive)]">{errors.title.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="book-pages">Total Halaman</Label>
              <Input
                id="book-pages"
                type="number"
                min={1}
                placeholder="37"
                className="tabular-nums"
                {...register('totalPages')}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="book-sequence">Urutan *</Label>
              <Input
                id="book-sequence"
                type="number"
                min={1}
                className="tabular-nums"
                {...register('sequenceOrder')}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="book-notes">Keterangan (Opsional)</Label>
            <Input id="book-notes" placeholder="Catatan tambahan..." {...register('notes')} />
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/30 p-3.5 sm:grid-cols-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-sm font-medium">Tes EHB</div>
                <div className="text-[11px] text-[var(--muted-foreground)]">
                  {schoolLevel === 'TK' ? 'Nonaktif untuk jenjang TK' : 'KKM kelulusan ≥ 70'}
                </div>
              </div>
              <Switch
                checked={schoolLevel === 'TK' ? false : hasEhbTest}
                disabled={schoolLevel === 'TK'}
                onCheckedChange={(checked) => setValue('hasEhbTest', checked)}
                aria-label="Tes EHB"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-sm font-medium">Status Aktif</div>
                <div className="text-[11px] text-[var(--muted-foreground)]">
                  Tersedia di log &amp; UPT
                </div>
              </div>
              <Switch
                checked={isActive}
                onCheckedChange={(checked) => setValue('isActive', checked)}
                aria-label="Status Aktif"
              />
            </div>
          </div>

          {category === 'STAR_BOOK' && (
            <div className="rounded-[var(--radius-sm)] border border-[var(--warning)]/40 bg-[var(--warning)]/10 px-3 py-2 text-xs text-[var(--foreground)]">
              <strong>Prasyarat Buku Bintang (RB-CUR-02):</strong> Siswa SD wajib menuntaskan
              minimal <strong>10 Buku Reguler</strong> di tingkat yang sama sebelum mengerjakan buku
              ini.
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? 'Menyimpan...'
                : isEditing
                  ? 'Simpan Perubahan'
                  : 'Tambahkan Buku'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
