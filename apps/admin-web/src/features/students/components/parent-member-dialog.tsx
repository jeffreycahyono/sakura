import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  PARENT_RELATIONSHIPS,
  createParentMemberSchema,
  type CreateParentMemberFormInput,
  type CreateParentMemberInput,
  type ParentMemberDto,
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
import { getParentRelationshipLabel } from '../view-models';

export interface ParentMemberDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingMember: ParentMemberDto | null;
  defaultRelationship?: 'MOTHER' | 'FATHER' | 'GUARDIAN' | 'OTHER';
  isSubmitting: boolean;
  onSubmit: (values: CreateParentMemberInput) => Promise<void>;
}

export function ParentMemberDialog({
  open,
  onOpenChange,
  editingMember,
  defaultRelationship = 'FATHER',
  isSubmitting,
  onSubmit,
}: ParentMemberDialogProps) {
  const isEditing = Boolean(editingMember);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateParentMemberFormInput, unknown, CreateParentMemberInput>({
    resolver: zodResolver(createParentMemberSchema),
    defaultValues: {
      fullName: '',
      phoneWhatsapp: '',
      email: '',
      relationship: defaultRelationship,
      isPrimaryContact: false,
      receiveWaNotifications: true,
      isActive: true,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editingMember) {
      reset({
        fullName: editingMember.fullName,
        phoneWhatsapp: editingMember.phoneWhatsapp ?? '',
        email: editingMember.email ?? '',
        relationship: editingMember.relationship,
        isPrimaryContact: editingMember.isPrimaryContact,
        receiveWaNotifications: editingMember.receiveWaNotifications,
        isActive: editingMember.isActive,
      });
    } else {
      reset({
        fullName: '',
        phoneWhatsapp: '',
        email: '',
        relationship: defaultRelationship,
        isPrimaryContact: false,
        receiveWaNotifications: true,
        isActive: true,
      });
    }
  }, [open, editingMember, defaultRelationship, reset]);

  const isPrimaryContact = watch('isPrimaryContact') ?? false;
  const receiveWaNotifications = watch('receiveWaNotifications') ?? true;
  const isActive = watch('isActive') ?? true;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Edit Akun Login Wali' : 'Tambah Akun Login Orang Tua / Wali'}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Perbarui data kontak & preferensi akun wali ini. Perubahan email otomatis ditandai terverifikasi untuk Google OAuth2.'
              : 'Sistem selalu membuat akun login PARENT baru (nomor WA & email terpisah). Seluruh anak dalam keluarga otomatis terlihat.'}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(async (values) => {
            await onSubmit(values);
          })}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="member-full-name">Nama Lengkap *</Label>
              <Input
                id="member-full-name"
                placeholder="Contoh: Budi Santoso"
                {...register('fullName')}
              />
              {errors.fullName && (
                <p className="text-xs text-[var(--destructive)]">{errors.fullName.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="member-relationship">Hubungan *</Label>
              <Select id="member-relationship" {...register('relationship')}>
                {PARENT_RELATIONSHIPS.map((rel) => (
                  <option key={rel} value={rel}>
                    {getParentRelationshipLabel(rel)}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="member-wa">No. WhatsApp (Login OTP) *</Label>
            <Input
              id="member-wa"
              className="tabular-nums"
              placeholder="081234567891"
              {...register('phoneWhatsapp')}
            />
            {errors.phoneWhatsapp && (
              <p className="text-xs text-[var(--destructive)]">{errors.phoneWhatsapp.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="member-email">Email Google (Opsional)</Label>
            <Input
              id="member-email"
              type="email"
              placeholder="nama@gmail.com"
              {...register('email')}
            />
            <p className="text-[11px] text-[var(--muted-foreground)]">
              Otomatis ditandai terverifikasi agar langsung bisa login Gmail.
            </p>
            {errors.email && (
              <p className="text-xs text-[var(--destructive)]">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/35 p-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-medium">Jadikan Kontak Utama</div>
                <div className="text-[11px] text-[var(--muted-foreground)]">
                  Satu keluarga memiliki tepat 1 kontak utama.
                </div>
              </div>
              <Switch
                checked={isPrimaryContact}
                disabled={isEditing && editingMember?.isPrimaryContact === true}
                onCheckedChange={(checked) => setValue('isPrimaryContact', checked)}
                aria-label="Jadikan Kontak Utama"
              />
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-2">
              <div>
                <div className="text-xs font-medium">Notifikasi WhatsApp</div>
                <div className="text-[11px] text-[var(--muted-foreground)]">
                  Terima pengingat jadwal, tagihan &amp; rapor.
                </div>
              </div>
              <Switch
                checked={receiveWaNotifications}
                onCheckedChange={(checked) => setValue('receiveWaNotifications', checked)}
                aria-label="Notifikasi WhatsApp"
              />
            </div>

            {isEditing && (
              <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-2">
                <div>
                  <div className="text-xs font-medium">Akun Login Aktif</div>
                  <div className="text-[11px] text-[var(--muted-foreground)]">
                    Nonaktifkan bila tidak diizinkan login.
                  </div>
                </div>
                <Switch
                  checked={isActive}
                  onCheckedChange={(checked) => setValue('isActive', checked)}
                  aria-label="Akun Login Aktif"
                />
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
              {isSubmitting ? 'Menyimpan...' : isEditing ? 'Simpan Perubahan' : 'Tambahkan Wali'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
