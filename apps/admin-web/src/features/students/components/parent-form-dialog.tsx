import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  createParentSchema,
  type BranchWithCountsDto,
  type CreateParentFormInput,
  type CreateParentInput,
  type ParentDto,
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

export interface ParentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingParent: ParentDto | null;
  branches: BranchWithCountsDto[];
  lockedBranchId?: string | null;
  onSubmit: (values: CreateParentInput) => Promise<void>;
  isSubmitting: boolean;
}

export function ParentFormDialog({
  open,
  onOpenChange,
  editingParent,
  branches,
  lockedBranchId = null,
  onSubmit,
  isSubmitting,
}: ParentFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateParentFormInput, unknown, CreateParentInput>({
    resolver: zodResolver(createParentSchema),
    defaultValues: {
      branchId: lockedBranchId ?? branches[0]?.id ?? null,
      fullName: '',
      phoneWhatsapp: '',
      email: '',
      phoneSecondary: '',
      address: '',
      notes: '',
      isActive: true,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editingParent) {
      reset({
        branchId: editingParent.branchId,
        fullName: editingParent.fullName,
        phoneWhatsapp: editingParent.phoneWhatsapp ?? '',
        email: editingParent.email ?? '',
        phoneSecondary: editingParent.phoneSecondary ?? '',
        address: editingParent.address ?? '',
        notes: editingParent.notes ?? '',
        isActive: editingParent.isActive,
      });
    } else {
      reset({
        branchId: lockedBranchId ?? branches[0]?.id ?? null,
        fullName: '',
        phoneWhatsapp: '',
        email: '',
        phoneSecondary: '',
        address: '',
        notes: '',
        isActive: true,
      });
    }
  }, [open, editingParent, lockedBranchId, branches, reset]);

  const isActive = watch('isActive') ?? true;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingParent ? 'Edit Profil Orang Tua / Wali' : 'Tambah Orang Tua / Wali Baru'}
          </DialogTitle>
          <DialogDescription>
            Sistem otomatis membuat akun login orang tua (Eager User Creation). Nomor WhatsApp
            dipakai untuk login OTP, dan email yang diisi langsung ditandai terverifikasi agar
            bisa login via Google OAuth2.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(async (values) => {
            await onSubmit(values);
          })}
          className="space-y-4"
        >
          {!editingParent && !lockedBranchId && (
            <div className="space-y-1.5">
              <Label htmlFor="parent-branch">Cabang Terdaftar *</Label>
              <Select id="parent-branch" {...register('branchId')}>
                <option value="">Pilih cabang...</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.code} — {branch.name}
                  </option>
                ))}
              </Select>
              {errors.branchId && (
                <p className="text-xs text-[var(--destructive)]">{errors.branchId.message}</p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="parent-full-name">Nama Lengkap Orang Tua / Wali *</Label>
            <Input
              id="parent-full-name"
              placeholder="Contoh: Angelia"
              {...register('fullName')}
            />
            {errors.fullName && (
              <p className="text-xs text-[var(--destructive)]">{errors.fullName.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="parent-wa">No. WhatsApp Utama *</Label>
              <Input
                id="parent-wa"
                className="tabular-nums"
                placeholder="081234567890"
                {...register('phoneWhatsapp')}
              />
              {errors.phoneWhatsapp && (
                <p className="text-xs text-[var(--destructive)]">{errors.phoneWhatsapp.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="parent-phone-2">No. Kontak Cadangan</Label>
              <Input
                id="parent-phone-2"
                className="tabular-nums"
                placeholder="0812xxxx (Ayah)"
                {...register('phoneSecondary')}
              />
              {errors.phoneSecondary && (
                <p className="text-xs text-[var(--destructive)]">{errors.phoneSecondary.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="parent-email">Email Google (Opsional)</Label>
            <Input
              id="parent-email"
              type="email"
              placeholder="nama@gmail.com"
              {...register('email')}
            />
            <p className="text-[11px] text-[var(--muted-foreground)]">
              Jika diisi, email otomatis terverifikasi untuk login Gmail / Google OAuth2.
            </p>
            {errors.email && (
              <p className="text-xs text-[var(--destructive)]">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="parent-address">Alamat Domisili</Label>
            <textarea
              id="parent-address"
              rows={2}
              placeholder="Alamat tempat tinggal keluarga"
              className="w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
              {...register('address')}
            />
            {errors.address && (
              <p className="text-xs text-[var(--destructive)]">{errors.address.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="parent-notes">Catatan Internal Admin</Label>
            <textarea
              id="parent-notes"
              rows={2}
              placeholder="Hanya terlihat oleh staf internal, tidak ditampilkan ke orang tua"
              className="w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
              {...register('notes')}
            />
            {errors.notes && (
              <p className="text-xs text-[var(--destructive)]">{errors.notes.message}</p>
            )}
          </div>

          {editingParent && (
            <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/40 px-3 py-2.5">
              <div>
                <div className="text-sm font-medium">Akun Wali Aktif</div>
                <div className="text-xs text-[var(--muted-foreground)]">
                  Nonaktifkan jika akun wali tidak lagi diizinkan login.
                </div>
              </div>
              <Switch
                checked={isActive}
                onCheckedChange={(checked) => setValue('isActive', checked)}
                aria-label="Status aktif akun orang tua"
              />
            </div>
          )}

          <DialogFooter className="pt-2">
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
                : editingParent
                  ? 'Simpan Perubahan'
                  : 'Daftarkan Orang Tua'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
