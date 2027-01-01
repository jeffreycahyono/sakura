import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  updateCurriculumGradeSchema,
  type CurriculumGradeDto,
  type UpdateCurriculumGradeFormInput,
  type UpdateCurriculumGradeInput,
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
  Switch,
} from '@sakura/ui';

export interface GradeFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  grade: CurriculumGradeDto | null;
  isSubmitting: boolean;
  onSubmit: (id: string, values: UpdateCurriculumGradeInput) => Promise<void>;
}

export function GradeFormDialog({
  open,
  onOpenChange,
  grade,
  isSubmitting,
  onSubmit,
}: GradeFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<UpdateCurriculumGradeFormInput, unknown, UpdateCurriculumGradeInput>({
    resolver: zodResolver(updateCurriculumGradeSchema),
    defaultValues: {
      name: '',
      coverColorName: '',
      coverColorHex: '',
      targetBooksPerYear: 15,
      hasOfficialCertificate: true,
      minCouponsForCert: 8,
      minRegularBooksForCert: 10,
      minStarBooksForCert: 1,
    },
  });

  useEffect(() => {
    if (!open || !grade) return;
    reset({
      name: grade.name,
      coverColorName: grade.coverColorName ?? '',
      coverColorHex: grade.coverColorHex ?? '',
      targetBooksPerYear: grade.targetBooksPerYear ?? 15,
      hasOfficialCertificate: grade.hasOfficialCertificate,
      minCouponsForCert: grade.minCouponsForCert,
      minRegularBooksForCert: grade.minRegularBooksForCert,
      minStarBooksForCert: grade.minStarBooksForCert,
    });
  }, [open, grade, reset]);

  const hasCert = watch('hasOfficialCertificate') ?? false;
  const coverColorHex = watch('coverColorHex') ?? '';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Tingkat Kurikulum {grade?.code}</DialogTitle>
          <DialogDescription>
            Perbarui identitas warna sampul fisik buku, target tahunan, dan syarat sertifikat
            tingkat resmi Sakamoto Pusat.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={handleSubmit(async (values) => {
            if (!grade) return;
            await onSubmit(grade.id, values);
          })}
        >
          <div className="space-y-1.5">
            <Label htmlFor="grade-name">Nama Tampilan *</Label>
            <Input id="grade-name" {...register('name')} />
            {errors.name && (
              <p className="text-xs text-[var(--destructive)]">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="grade-color-name">Nama Warna Sampul</Label>
              <Input
                id="grade-color-name"
                placeholder="Contoh: Hijau"
                {...register('coverColorName')}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="grade-color-hex">Kode Warna HEX</Label>
              <div className="flex items-center gap-2">
                <span
                  className="h-9 w-9 shrink-0 rounded-[var(--radius-sm)] border border-[var(--border)]"
                  style={{
                    backgroundColor:
                      typeof coverColorHex === 'string' && /^#[0-9A-Fa-f]{6}$/.test(coverColorHex)
                        ? coverColorHex
                        : '#E2E8F0',
                  }}
                />
                <Input
                  id="grade-color-hex"
                  placeholder="#22C55E"
                  className="tabular-nums uppercase"
                  {...register('coverColorHex')}
                />
              </div>
              {errors.coverColorHex && (
                <p className="text-xs text-[var(--destructive)]">{errors.coverColorHex.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="grade-target">Target Buku per Tahun</Label>
            <Input
              id="grade-target"
              type="number"
              min={1}
              className="tabular-nums"
              {...register('targetBooksPerYear')}
            />
          </div>

          <div className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/30 p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium">Sertifikat Resmi Pusat</div>
                <div className="text-xs text-[var(--muted-foreground)]">
                  Aktif untuk SD (Grade 1–6); nonaktif untuk TK &amp; SMP.
                </div>
              </div>
              <Switch
                checked={hasCert}
                onCheckedChange={(checked) => setValue('hasOfficialCertificate', checked)}
                aria-label="Sertifikat Resmi Pusat"
              />
            </div>

            {hasCert && (
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <div className="space-y-1">
                  <Label htmlFor="grade-min-coupons" className="text-xs">
                    Min. Kupon
                  </Label>
                  <Input
                    id="grade-min-coupons"
                    type="number"
                    min={0}
                    className="tabular-nums"
                    {...register('minCouponsForCert')}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="grade-min-regular" className="text-xs">
                    Min. Reguler
                  </Label>
                  <Input
                    id="grade-min-regular"
                    type="number"
                    min={0}
                    className="tabular-nums"
                    {...register('minRegularBooksForCert')}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="grade-min-star" className="text-xs">
                    Min. Bintang
                  </Label>
                  <Input
                    id="grade-min-star"
                    type="number"
                    min={0}
                    className="tabular-nums"
                    {...register('minStarBooksForCert')}
                  />
                </div>
              </div>
            )}
          </div>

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
              {isSubmitting ? 'Menyimpan...' : 'Simpan Pengaturan'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
