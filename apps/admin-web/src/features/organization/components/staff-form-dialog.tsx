import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import {
  createStaffUserSchema,
  isGlobalRole,
  type BranchWithCountsDto,
  type CreateStaffUserFormInput,
  type CreateStaffUserInput,
  type StaffRole,
  type UserDto,
} from '@sakura/shared';
import {
  Button,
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
} from '@sakura/ui';
import { sakuraApi } from '../../../lib/api';
import { extractErrorMessage } from '../view-models';

export interface StaffFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingUser: UserDto | null;
  branches: BranchWithCountsDto[];
  assignableRoles?: readonly StaffRole[];
  lockedBranchId?: string | null;
  onSubmit: (values: CreateStaffUserFormInput) => Promise<void>;
  isSubmitting: boolean;
}

const DEFAULT_ASSIGNABLE_ROLES: readonly StaffRole[] = [
  'SUPER_ADMIN',
  'OWNER',
  'BRANCH_ADMIN',
  'TEACHER',
];

function getRoleOptionLabel(role: StaffRole): string {
  switch (role) {
    case 'SUPER_ADMIN':
      return 'Super Admin (Lintas Cabang & Audit)';
    case 'OWNER':
      return 'Owner (Lintas Cabang)';
    case 'BRANCH_ADMIN':
      return 'Admin Cabang';
    case 'TEACHER':
      return 'Guru';
  }
}

export function StaffFormDialog({
  open,
  onOpenChange,
  editingUser,
  branches,
  assignableRoles = DEFAULT_ASSIGNABLE_ROLES,
  lockedBranchId = null,
  onSubmit,
  isSubmitting,
}: StaffFormDialogProps) {
  const defaultRole: StaffRole = assignableRoles.includes('TEACHER')
    ? 'TEACHER'
    : (assignableRoles[0] ?? 'TEACHER');

  const [signaturePreviewUrl, setSignaturePreviewUrl] = useState<string | null>(null);
  const [isUploadingSignature, setIsUploadingSignature] = useState(false);
  const [signatureUploadError, setSignatureUploadError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateStaffUserFormInput, unknown, CreateStaffUserInput>({
    resolver: zodResolver(createStaffUserSchema),
    defaultValues: {
      role: defaultRole,
      branchId: lockedBranchId ?? branches[0]?.id ?? null,
      fullName: '',
      nickname: '',
      email: '',
      phoneWhatsapp: '',
      teacherSpecialization: '',
      signatureImageUrl: '',
      password: '',
      isActive: true,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editingUser && editingUser.role !== 'PARENT') {
      reset({
        role: editingUser.role,
        branchId: isGlobalRole(editingUser.role) ? null : editingUser.branchId,
        fullName: editingUser.fullName,
        nickname: editingUser.nickname ?? '',
        email: editingUser.email ?? '',
        phoneWhatsapp: editingUser.phoneWhatsapp ?? '',
        teacherSpecialization: editingUser.teacherSpecialization ?? '',
        signatureImageUrl: editingUser.signatureImageUrl ?? '',
        password: '',
        isActive: editingUser.isActive,
      });
      setSignaturePreviewUrl(editingUser.signatureImageSignedUrl ?? null);
      setSignatureUploadError(null);
    } else {
      reset({
        role: defaultRole,
        branchId: lockedBranchId ?? (isGlobalRole(defaultRole) ? null : (branches[0]?.id ?? null)),
        fullName: '',
        nickname: '',
        email: '',
        phoneWhatsapp: '',
        teacherSpecialization: '',
        signatureImageUrl: '',
        password: '',
        isActive: true,
      });
      setSignaturePreviewUrl(null);
      setSignatureUploadError(null);
    }
  }, [open, editingUser, branches, defaultRole, lockedBranchId, reset]);

  const role = watch('role');
  const rawBranchId = watch('branchId');
  const branchId = typeof rawBranchId === 'string' ? rawBranchId : '';
  const signatureKey = watch('signatureImageUrl');
  const isActive = watch('isActive') ?? true;
  const globalRole = isGlobalRole(role);

  const handleUploadSignature = async (file: File) => {
    setIsUploadingSignature(true);
    setSignatureUploadError(null);
    try {
      const uploaded = await sakuraApi.storage.upload({
        file,
        category: 'TEACHER_SIGNATURE',
        branchId: lockedBranchId ?? (branchId || null),
      });
      setValue('signatureImageUrl', uploaded.objectKey, {
        shouldDirty: true,
        shouldValidate: true,
      });
      setSignaturePreviewUrl(uploaded.signedUrl);
      toast.success('Tanda tangan guru berhasil diunggah.');
    } catch (err) {
      const message = extractErrorMessage(err, 'Gagal mengunggah tanda tangan.');
      setSignatureUploadError(message);
      toast.error(message);
    } finally {
      setIsUploadingSignature(false);
    }
  };

  const submitHandler = handleSubmit(async (data) => {
    const { password, ...rest } = data;
    await onSubmit({
      ...rest,
      branchId: isGlobalRole(data.role) ? null : (lockedBranchId ?? data.branchId ?? null),
      ...(password && password.trim().length > 0 ? { password } : {}),
    });
    onOpenChange(false);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{editingUser ? 'Ubah Data Staf' : 'Tambah Staf Baru'}</DialogTitle>
          <DialogDescription>
            Hanya untuk peran yang sesuai kewenangan Anda. Akun Orang Tua dibuat bersama profil
            keluarga pada Domain 2.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submitHandler} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="staff-role">Peran *</Label>
              <Select
                id="staff-role"
                value={role}
                onChange={(e) => {
                  const nextRole = e.target.value as StaffRole;
                  setValue('role', nextRole, { shouldValidate: true });
                  if (isGlobalRole(nextRole)) {
                    setValue('branchId', null, { shouldValidate: true });
                  } else if (lockedBranchId) {
                    setValue('branchId', lockedBranchId, { shouldValidate: true });
                  } else if (!branchId && branches[0]?.id) {
                    setValue('branchId', branches[0].id, { shouldValidate: true });
                  }
                }}
              >
                {assignableRoles.map((option) => (
                  <option key={option} value={option}>
                    {getRoleOptionLabel(option)}
                  </option>
                ))}
              </Select>
              {errors.role && (
                <p className="text-xs text-[var(--destructive)]">{errors.role.message}</p>
              )}
            </div>

            {!globalRole ? (
              <div className="space-y-1.5">
                <Label htmlFor="staff-branch">Cabang *</Label>
                <Select
                  id="staff-branch"
                  value={lockedBranchId ?? branchId}
                  disabled={lockedBranchId !== null}
                  onChange={(e) =>
                    setValue('branchId', e.target.value === '' ? null : e.target.value, {
                      shouldValidate: true,
                    })
                  }
                >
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
            ) : (
              <div className="flex items-end">
                <p className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/60 px-3 py-2 text-xs text-[var(--muted-foreground)]">
                  Akun {role === 'SUPER_ADMIN' ? 'Super Admin' : 'Owner'} memiliki akses lintas
                  semua cabang (tanpa terikat satu cabang).
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="staff-fullname">Nama Lengkap *</Label>
              <Input id="staff-fullname" placeholder="Marlinne" {...register('fullName')} />
              {errors.fullName && (
                <p className="text-xs text-[var(--destructive)]">{errors.fullName.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="staff-nickname">Nama Sapaan</Label>
              <Input id="staff-nickname" placeholder="Ms. Marlinne" {...register('nickname')} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="staff-wa">Nomor WhatsApp</Label>
              <Input
                id="staff-wa"
                placeholder="081100000004"
                className="tabular-nums"
                {...register('phoneWhatsapp')}
              />
              {errors.phoneWhatsapp && (
                <p className="text-xs text-[var(--destructive)]">{errors.phoneWhatsapp.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="staff-email">Email</Label>
              <Input
                id="staff-email"
                type="email"
                placeholder="nama@sakamoto-center.id"
                {...register('email')}
              />
              {errors.email && (
                <p className="text-xs text-[var(--destructive)]">{errors.email.message}</p>
              )}
            </div>
          </div>

          {!editingUser && (
            <div className="space-y-1.5">
              <Label htmlFor="staff-password">Kata Sandi Awal (Opsional)</Label>
              <Input
                id="staff-password"
                type="password"
                placeholder="Minimal 8 karakter (kosongkan jika hanya login Google)"
                {...register('password')}
              />
              {errors.password && (
                <p className="text-xs text-[var(--destructive)]">{errors.password.message}</p>
              )}
            </div>
          )}

          {role === 'TEACHER' && (
            <div className="space-y-4 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/40 p-3.5">
              <div className="space-y-1.5">
                <Label htmlFor="staff-spec">Spesialisasi Jenjang</Label>
                <Input
                  id="staff-spec"
                  placeholder="Contoh: SD Grade 1-2"
                  {...register('teacherSpecialization')}
                />
              </div>
              <FileUploadField
                id="staff-sig"
                label="Tanda Tangan Guru (Opsional)"
                hint="PNG atau WebP (latar transparan disarankan) · Maks. 2 MB"
                accept="image/png,image/webp"
                kind="image"
                value={typeof signatureKey === 'string' ? signatureKey : null}
                previewUrl={signaturePreviewUrl}
                isUploading={isUploadingSignature}
                disabled={isSubmitting}
                error={signatureUploadError ?? errors.signatureImageUrl?.message ?? null}
                onSelectFile={handleUploadSignature}
                onRemove={() => {
                  setValue('signatureImageUrl', '', { shouldDirty: true, shouldValidate: true });
                  setSignaturePreviewUrl(null);
                  setSignatureUploadError(null);
                }}
              />
            </div>
          )}

          <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/50 px-3.5 py-2.5">
            <div>
              <Label htmlFor="staff-active">Akun Aktif</Label>
              <p className="text-xs text-[var(--muted-foreground)]">
                Nonaktifkan tanpa menghapus histori rapor lama.
              </p>
            </div>
            <Switch
              id="staff-active"
              checked={isActive}
              onCheckedChange={(checked) => setValue('isActive', checked)}
            />
          </div>

          <DialogFooter>
            <Button variant="secondary" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting || isUploadingSignature}>
              {isSubmitting ? 'Menyimpan...' : editingUser ? 'Simpan Perubahan' : 'Tambah Staf'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
