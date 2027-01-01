import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  createBranchSchema,
  type BranchWithCountsDto,
  type CreateBranchFormInput,
  type CreateBranchInput,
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
  Textarea,
} from '@sakura/ui';

export interface CreateBranchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: CreateBranchFormInput) => Promise<BranchWithCountsDto | void>;
  isSubmitting: boolean;
}

export function CreateBranchDialog({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting,
}: CreateBranchDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateBranchFormInput, unknown, CreateBranchInput>({
    resolver: zodResolver(createBranchSchema),
    defaultValues: {
      code: '',
      name: '',
      legalEntityName: '',
      bankName: '',
      bankAccountNumber: '',
      bankAccountHolder: '',
      address: '',
      phoneWhatsapp: '',
      directorName: '',
      defaultMaxSlotCapacity: 5,
      showEhbNumericScore: true,
      restrictTop3Predicates: false,
      isActive: true,
    },
  });

  useEffect(() => {
    if (!open) {
      reset();
    }
  }, [open, reset]);

  const showEhbNumericScore = watch('showEhbNumericScore') ?? true;
  const restrictTop3Predicates = watch('restrictTop3Predicates') ?? false;

  const submitHandler = handleSubmit(async (data) => {
    await onSubmit(data);
    reset();
    onOpenChange(false);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Tambah Cabang Baru</DialogTitle>
          <DialogDescription>
            Daftarkan identitas cabang Sakamoto Center beserta kebijakan tampilan rapor lokal.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submitHandler} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="branch-code">Kode Cabang *</Label>
              <Input
                id="branch-code"
                placeholder="Contoh: BDG-01"
                className="uppercase"
                {...register('code')}
              />
              {errors.code && (
                <p className="text-xs text-[var(--destructive)]">{errors.code.message}</p>
              )}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="branch-name">Nama Resmi Cabang *</Label>
              <Input
                id="branch-name"
                placeholder="Contoh: Sakamoto Center Cabang ..."
                {...register('name')}
              />
              {errors.name && (
                <p className="text-xs text-[var(--destructive)]">{errors.name.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="branch-legal">Badan Usaha (Opsional)</Label>
              <Input
                id="branch-legal"
                placeholder="Contoh: CV / PT Pengelola Cabang"
                {...register('legalEntityName')}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="branch-wa">WhatsApp Admin (Opsional)</Label>
              <Input
                id="branch-wa"
                placeholder="081122334401"
                className="tabular-nums"
                {...register('phoneWhatsapp')}
              />
              {errors.phoneWhatsapp && (
                <p className="text-xs text-[var(--destructive)]">{errors.phoneWhatsapp.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="branch-director">Center Director (Opsional)</Label>
              <Input
                id="branch-director"
                placeholder="Contoh: Nama Pimpinan Cabang"
                {...register('directorName')}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="branch-cap">Soft Cap Siswa / Sesi</Label>
              <Input
                id="branch-cap"
                type="number"
                min={1}
                max={50}
                className="tabular-nums"
                {...register('defaultMaxSlotCapacity', { valueAsNumber: true })}
              />
              {errors.defaultMaxSlotCapacity && (
                <p className="text-xs text-[var(--destructive)]">
                  {errors.defaultMaxSlotCapacity.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="branch-address">Alamat (Opsional)</Label>
            <Textarea
              id="branch-address"
              placeholder="Alamat fisik cabang..."
              {...register('address')}
            />
          </div>

          <div className="space-y-3 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/50 p-3.5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <Label htmlFor="branch-show-ehb">Tampilkan Skor Angka EHB</Label>
                <p className="text-xs text-[var(--muted-foreground)]">
                  Aktif: tampilkan angka 0–100. Nonaktif: konversi ke Very Good / Excellent.
                </p>
              </div>
              <Switch
                id="branch-show-ehb"
                checked={showEhbNumericScore}
                onCheckedChange={(checked) => setValue('showEhbNumericScore', checked)}
              />
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-[var(--border)] pt-3">
              <div>
                <Label htmlFor="branch-top3">Batasi 3 Predikat Teratas</Label>
                <p className="text-xs text-[var(--muted-foreground)]">
                  Hanya tampilkan Excellent, Very Good, dan Good di form rapor cabang ini.
                </p>
              </div>
              <Switch
                id="branch-top3"
                checked={restrictTop3Predicates}
                onCheckedChange={(checked) => setValue('restrictTop3Predicates', checked)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="secondary" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Menyimpan...' : 'Simpan Cabang'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
