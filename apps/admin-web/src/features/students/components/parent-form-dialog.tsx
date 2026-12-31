import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import {
  PARENT_RELATIONSHIPS,
  createParentSchema,
  type BranchWithCountsDto,
  type CreateParentFormInput,
  type CreateParentInput,
  type ParentDto,
  type UpdateParentInput,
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
} from '@sakura/ui';
import { getParentRelationshipLabel } from '../view-models';

export interface ParentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingParent: ParentDto | null;
  branches: BranchWithCountsDto[];
  lockedBranchId?: string | null;
  defaultFullName?: string;
  defaultPhoneWhatsapp?: string;
  onCreate: (values: CreateParentInput) => Promise<void>;
  onUpdateHousehold: (id: string, values: UpdateParentInput) => Promise<void>;
  isSubmitting: boolean;
}

export function ParentFormDialog({
  open,
  onOpenChange,
  editingParent,
  branches,
  lockedBranchId = null,
  defaultFullName = '',
  defaultPhoneWhatsapp = '',
  onCreate,
  onUpdateHousehold,
  isSubmitting,
}: ParentFormDialogProps) {
  const isEditing = Boolean(editingParent);
  const [hasSecondGuardian, setHasSecondGuardian] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<CreateParentFormInput, unknown, CreateParentInput>({
    resolver: zodResolver(createParentSchema),
    defaultValues: {
      branchId: lockedBranchId ?? branches[0]?.id ?? null,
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
    },
  });

  useEffect(() => {
    if (!open) return;
    setHasSecondGuardian(false);

    if (editingParent) {
      reset({
        branchId: editingParent.branchId,
        familyLabel: editingParent.familyLabel ?? '',
        phoneSecondary: editingParent.phoneSecondary ?? '',
        address: editingParent.address ?? '',
        notes: editingParent.notes ?? '',
        members: [
          {
            fullName: editingParent.primaryMember.fullName,
            phoneWhatsapp: editingParent.primaryMember.phoneWhatsapp ?? '+6281200000000',
            email: editingParent.primaryMember.email ?? '',
            relationship: editingParent.primaryMember.relationship,
            isPrimaryContact: true,
            receiveWaNotifications: editingParent.primaryMember.receiveWaNotifications,
            isActive: editingParent.primaryMember.isActive,
          },
        ],
      });
    } else {
      reset({
        branchId: lockedBranchId ?? branches[0]?.id ?? null,
        familyLabel: '',
        phoneSecondary: '',
        address: '',
        notes: '',
        members: [
          {
            fullName: defaultFullName,
            phoneWhatsapp: defaultPhoneWhatsapp,
            email: '',
            relationship: 'MOTHER',
            isPrimaryContact: true,
            receiveWaNotifications: true,
            isActive: true,
          },
        ],
      });
    }
  }, [open, editingParent, lockedBranchId, branches, defaultFullName, defaultPhoneWhatsapp, reset]);

  const addSecondGuardian = () => {
    setHasSecondGuardian(true);
    setValue('members.1', {
      fullName: '',
      phoneWhatsapp: '',
      email: '',
      relationship: 'FATHER',
      isPrimaryContact: false,
      receiveWaNotifications: true,
      isActive: true,
    });
  };

  const removeSecondGuardian = () => {
    setHasSecondGuardian(false);
    setValue('members', [
      {
        fullName: '',
        phoneWhatsapp: '',
        email: '',
        relationship: 'MOTHER',
        isPrimaryContact: true,
        receiveWaNotifications: true,
        isActive: true,
      },
    ]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Edit Informasi Keluarga' : 'Tambah Keluarga / Orang Tua Baru'}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Ubah nama keluarga, kontak darurat, atau alamat. Untuk menambah/mengedit akun login Ibu atau Ayah, buka halaman Detail Keluarga.'
              : 'Daftarkan 1 atau 2 akun login orang tua (mis. Ibu & Ayah) sekaligus. Setiap email yang diisi otomatis terverifikasi untuk login Google OAuth2.'}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(async (values) => {
            if (isEditing && editingParent) {
              await onUpdateHousehold(editingParent.id, {
                familyLabel: values.familyLabel ?? null,
                phoneSecondary: values.phoneSecondary ?? null,
                address: values.address ?? null,
                notes: values.notes ?? null,
              });
            } else {
              await onCreate(values);
            }
          })}
          className="space-y-4"
        >
          {!isEditing && !lockedBranchId && (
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

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="parent-family-label">Nama Keluarga (Opsional)</Label>
              <Input
                id="parent-family-label"
                placeholder="Contoh: Keluarga Kaurrany"
                {...register('familyLabel')}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="parent-phone-2">Kontak Darurat Lainnya</Label>
              <Input
                id="parent-phone-2"
                className="tabular-nums"
                placeholder="0812xxxx (Nenek)"
                {...register('phoneSecondary')}
              />
            </div>
          </div>

          {!isEditing && (
            <div className="space-y-3">
              {/* Guardian 1 (Primary) */}
              <div className="space-y-3 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/30 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">Akun Login 1 (Kontak Utama)</span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="space-y-1 sm:col-span-2">
                    <Label htmlFor="m0-name">Nama Lengkap *</Label>
                    <Input
                      id="m0-name"
                      placeholder="Contoh: Angelia"
                      {...register('members.0.fullName')}
                    />
                    {errors.members?.[0]?.fullName && (
                      <p className="text-xs text-[var(--destructive)]">
                        {errors.members[0].fullName.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="m0-rel">Hubungan</Label>
                    <Select id="m0-rel" {...register('members.0.relationship')}>
                      {PARENT_RELATIONSHIPS.map((rel) => (
                        <option key={rel} value={rel}>
                          {getParentRelationshipLabel(rel)}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor="m0-wa">No. WhatsApp OTP *</Label>
                    <Input
                      id="m0-wa"
                      className="tabular-nums"
                      placeholder="081234567890"
                      {...register('members.0.phoneWhatsapp')}
                    />
                    {errors.members?.[0]?.phoneWhatsapp && (
                      <p className="text-xs text-[var(--destructive)]">
                        {errors.members[0].phoneWhatsapp.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="m0-email">Email Google (Opsional)</Label>
                    <Input
                      id="m0-email"
                      type="email"
                      placeholder="ibu@gmail.com"
                      {...register('members.0.email')}
                    />
                    {errors.members?.[0]?.email && (
                      <p className="text-xs text-[var(--destructive)]">
                        {errors.members[0].email.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Guardian 2 (Optional) */}
              {hasSecondGuardian ? (
                <div className="space-y-3 rounded-[var(--radius-sm)] border border-dashed border-[var(--border)] bg-[var(--surface-muted)]/20 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">Akun Login 2 (Ayah / Ibu / Wali)</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs text-[var(--destructive)]"
                      onClick={removeSecondGuardian}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="space-y-1 sm:col-span-2">
                      <Label htmlFor="m1-name">Nama Lengkap *</Label>
                      <Input
                        id="m1-name"
                        placeholder="Contoh: Budi Santoso"
                        {...register('members.1.fullName')}
                      />
                      {errors.members?.[1]?.fullName && (
                        <p className="text-xs text-[var(--destructive)]">
                          {errors.members[1].fullName.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="m1-rel">Hubungan</Label>
                      <Select id="m1-rel" {...register('members.1.relationship')}>
                        {PARENT_RELATIONSHIPS.map((rel) => (
                          <option key={rel} value={rel}>
                            {getParentRelationshipLabel(rel)}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label htmlFor="m1-wa">No. WhatsApp OTP *</Label>
                      <Input
                        id="m1-wa"
                        className="tabular-nums"
                        placeholder="081234567891"
                        {...register('members.1.phoneWhatsapp')}
                      />
                      {errors.members?.[1]?.phoneWhatsapp && (
                        <p className="text-xs text-[var(--destructive)]">
                          {errors.members[1].phoneWhatsapp.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="m1-email">Email Google (Opsional)</Label>
                      <Input
                        id="m1-email"
                        type="email"
                        placeholder="ayah@gmail.com"
                        {...register('members.1.email')}
                      />
                      {errors.members?.[1]?.email && (
                        <p className="text-xs text-[var(--destructive)]">
                          {errors.members[1].email.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="w-full border-dashed"
                  onClick={addSecondGuardian}
                >
                  <Plus className="h-4 w-4" />
                  Tambah Akun Login Orang Tua Kedua (Ayah / Ibu)
                </Button>
              )}

              {typeof errors.members?.message === 'string' && (
                <p className="text-xs text-[var(--destructive)]">{errors.members.message}</p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="parent-address">Alamat Domisili</Label>
            <textarea
              id="parent-address"
              rows={2}
              placeholder="Alamat tempat tinggal keluarga"
              className="w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
              {...register('address')}
            />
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
          </div>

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
                : isEditing
                  ? 'Simpan Perubahan'
                  : 'Daftarkan Keluarga'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
