import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Building2, DoorOpen, MessageSquare, SlidersHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import {
  updateBranchSchema,
  type BranchWithCountsDto,
  type UpdateBranchFormInput,
  type UpdateBranchInput,
} from '@sakura/shared';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ErrorState,
  FileUploadField,
  Input,
  Label,
  PageHeader,
  Skeleton,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
} from '@sakura/ui';
import { sakuraApi } from '../../../lib/api';
import { queryKeys } from '../../../lib/query-keys';
import { BranchRoomsTab } from '../components/branch-rooms-tab';
import { extractErrorMessage } from '../view-models';
import { getSessionStatusMeta } from '../../whatsapp/view-models';

function BranchProfileForm({ branch }: { branch: BranchWithCountsDto }) {
  const queryClient = useQueryClient();
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(
    branch.logoSignedUrl ?? null,
  );
  const [directorSigPreviewUrl, setDirectorSigPreviewUrl] = useState<string | null>(
    branch.directorSignatureSignedUrl ?? null,
  );
  const [uploadingField, setUploadingField] = useState<'logo' | 'directorSignature' | null>(null);
  const [uploadErrors, setUploadErrors] = useState<{
    logo?: string | null;
    directorSignature?: string | null;
  }>({});

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<UpdateBranchFormInput, unknown, UpdateBranchInput>({
    resolver: zodResolver(updateBranchSchema),
    defaultValues: {
      code: branch.code,
      name: branch.name,
      legalEntityName: branch.legalEntityName ?? '',
      bankName: branch.bankName ?? '',
      bankAccountNumber: branch.bankAccountNumber ?? '',
      bankAccountHolder: branch.bankAccountHolder ?? '',
      address: branch.address ?? '',
      phoneWhatsapp: branch.phoneWhatsapp ?? '',
      directorName: branch.directorName ?? '',
      logoUrl: branch.logoUrl ?? '',
      directorSignatureUrl: branch.directorSignatureUrl ?? '',
    },
  });

  useEffect(() => {
    reset({
      code: branch.code,
      name: branch.name,
      legalEntityName: branch.legalEntityName ?? '',
      bankName: branch.bankName ?? '',
      bankAccountNumber: branch.bankAccountNumber ?? '',
      bankAccountHolder: branch.bankAccountHolder ?? '',
      address: branch.address ?? '',
      phoneWhatsapp: branch.phoneWhatsapp ?? '',
      directorName: branch.directorName ?? '',
      logoUrl: branch.logoUrl ?? '',
      directorSignatureUrl: branch.directorSignatureUrl ?? '',
    });
    setLogoPreviewUrl(branch.logoSignedUrl ?? null);
    setDirectorSigPreviewUrl(branch.directorSignatureSignedUrl ?? null);
    setUploadErrors({});
  }, [branch, reset]);

  const logoKey = watch('logoUrl');
  const directorSigKey = watch('directorSignatureUrl');

  const handleUploadAsset = async (
    field: 'logo' | 'directorSignature',
    file: File,
  ) => {
    setUploadingField(field);
    setUploadErrors((prev) => ({ ...prev, [field]: null }));
    try {
      const uploaded = await sakuraApi.storage.upload({
        file,
        category: field === 'logo' ? 'BRANCH_LOGO' : 'DIRECTOR_SIGNATURE',
        branchId: branch.id,
      });
      if (field === 'logo') {
        setValue('logoUrl', uploaded.objectKey, { shouldDirty: true, shouldValidate: true });
        setLogoPreviewUrl(uploaded.signedUrl);
      } else {
        setValue('directorSignatureUrl', uploaded.objectKey, {
          shouldDirty: true,
          shouldValidate: true,
        });
        setDirectorSigPreviewUrl(uploaded.signedUrl);
      }
      toast.success(
        field === 'logo'
          ? 'Logo cabang diunggah. Klik Simpan Profil untuk menerapkan.'
          : 'Tanda tangan Director diunggah. Klik Simpan Profil untuk menerapkan.',
      );
    } catch (err) {
      const message = extractErrorMessage(err, 'Gagal mengunggah berkas ke S3.');
      setUploadErrors((prev) => ({ ...prev, [field]: message }));
      toast.error(message);
    } finally {
      setUploadingField(null);
    }
  };

  const updateMutation = useMutation({
    mutationFn: (values: UpdateBranchFormInput) => sakuraApi.branches.update(branch.id, values),
    onSuccess: () => {
      toast.success('Profil & rekening cabang berhasil disimpan.');
      void queryClient.invalidateQueries({ queryKey: queryKeys.branches.detail(branch.id) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.branches.all });
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const onSubmit = handleSubmit((values) => updateMutation.mutate(values));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profil &amp; Rekening Resmi Cabang</CardTitle>
        <CardDescription>
          Digunakan pada kop rapor bulanan, informasi invoice, serta pengesahan dokumen resmi.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="detail-code">Kode Cabang</Label>
              <Input id="detail-code" className="uppercase" {...register('code')} />
              {errors.code && (
                <p className="text-xs text-[var(--destructive)]">{errors.code.message}</p>
              )}
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="detail-name">Nama Resmi Cabang</Label>
              <Input id="detail-name" {...register('name')} />
              {errors.name && (
                <p className="text-xs text-[var(--destructive)]">{errors.name.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="detail-legal">Nama Badan Usaha</Label>
              <Input
                id="detail-legal"
                placeholder="Contoh: CV / PT Pengelola Cabang"
                {...register('legalEntityName')}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="detail-wa">Nomor WhatsApp Admin</Label>
              <Input
                id="detail-wa"
                className="tabular-nums"
                placeholder="+6281122334401"
                {...register('phoneWhatsapp')}
              />
              {errors.phoneWhatsapp && (
                <p className="text-xs text-[var(--destructive)]">{errors.phoneWhatsapp.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/40 p-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="detail-bank">Nama Bank</Label>
              <Input id="detail-bank" placeholder="BCA" {...register('bankName')} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="detail-acc-num">Nomor Rekening</Label>
              <Input
                id="detail-acc-num"
                className="tabular-nums"
                placeholder="Contoh: 1234567890"
                {...register('bankAccountNumber')}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="detail-acc-holder">Atas Nama Rekening</Label>
              <Input
                id="detail-acc-holder"
                placeholder="Contoh: CV / PT Pengelola Cabang"
                {...register('bankAccountHolder')}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="detail-address">Alamat Center</Label>
            <Textarea id="detail-address" {...register('address')} />
          </div>

          <div className="space-y-4">
            <div className="max-w-sm space-y-1.5">
              <Label htmlFor="detail-director">Nama Center Director</Label>
              <Input id="detail-director" {...register('directorName')} />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FileUploadField
                id="detail-logo"
                label="Logo Cabang"
                hint="PNG, JPEG, atau WebP · Maks. 2 MB"
                accept="image/png,image/jpeg,image/webp"
                kind="image"
                value={typeof logoKey === 'string' ? logoKey : null}
                previewUrl={logoPreviewUrl}
                isUploading={uploadingField === 'logo'}
                disabled={updateMutation.isPending}
                error={uploadErrors.logo ?? errors.logoUrl?.message ?? null}
                onSelectFile={(file) => handleUploadAsset('logo', file)}
                onRemove={() => {
                  setValue('logoUrl', '', { shouldDirty: true, shouldValidate: true });
                  setLogoPreviewUrl(null);
                  setUploadErrors((prev) => ({ ...prev, logo: null }));
                }}
              />

              <FileUploadField
                id="detail-sig"
                label="Tanda Tangan Center Director"
                hint="PNG atau WebP (latar transparan disarankan) · Maks. 2 MB"
                accept="image/png,image/webp"
                kind="image"
                value={typeof directorSigKey === 'string' ? directorSigKey : null}
                previewUrl={directorSigPreviewUrl}
                isUploading={uploadingField === 'directorSignature'}
                disabled={updateMutation.isPending}
                error={
                  uploadErrors.directorSignature ?? errors.directorSignatureUrl?.message ?? null
                }
                onSelectFile={(file) => handleUploadAsset('directorSignature', file)}
                onRemove={() => {
                  setValue('directorSignatureUrl', '', { shouldDirty: true, shouldValidate: true });
                  setDirectorSigPreviewUrl(null);
                  setUploadErrors((prev) => ({ ...prev, directorSignature: null }));
                }}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-[var(--border)] pt-4">
            <Button
              variant="secondary"
              disabled={!isDirty || updateMutation.isPending || uploadingField !== null}
              onClick={() => {
                reset();
                setLogoPreviewUrl(branch.logoSignedUrl ?? null);
                setDirectorSigPreviewUrl(branch.directorSignatureSignedUrl ?? null);
                setUploadErrors({});
              }}
            >
              Reset
            </Button>
            <Button type="submit" disabled={updateMutation.isPending || uploadingField !== null}>
              {updateMutation.isPending ? 'Menyimpan...' : 'Simpan Profil'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function BranchPoliciesForm({ branch }: { branch: BranchWithCountsDto }) {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<UpdateBranchFormInput, unknown, UpdateBranchInput>({
    resolver: zodResolver(updateBranchSchema),
    defaultValues: {
      defaultMaxSlotCapacity: branch.defaultMaxSlotCapacity,
      showEhbNumericScore: branch.showEhbNumericScore,
      restrictTop3Predicates: branch.restrictTop3Predicates,
      isActive: branch.isActive,
    },
  });

  useEffect(() => {
    reset({
      defaultMaxSlotCapacity: branch.defaultMaxSlotCapacity,
      showEhbNumericScore: branch.showEhbNumericScore,
      restrictTop3Predicates: branch.restrictTop3Predicates,
      isActive: branch.isActive,
    });
  }, [branch, reset]);

  const showEhbNumericScore = watch('showEhbNumericScore') ?? branch.showEhbNumericScore;
  const restrictTop3Predicates = watch('restrictTop3Predicates') ?? branch.restrictTop3Predicates;
  const isActive = watch('isActive') ?? branch.isActive;

  const updateMutation = useMutation({
    mutationFn: (values: UpdateBranchFormInput) => sakuraApi.branches.update(branch.id, values),
    onSuccess: () => {
      toast.success('Kebijakan operasional & rapor berhasil disimpan.');
      void queryClient.invalidateQueries({ queryKey: queryKeys.branches.detail(branch.id) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.branches.all });
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const onSubmit = handleSubmit((values) => updateMutation.mutate(values));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Kebijakan Operasional &amp; Rapor</CardTitle>
        <CardDescription>
          Sesuaikan preferensi lokal cabang tanpa memengaruhi cabang lain.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-5">
          <div className="max-w-xs space-y-1.5">
            <Label htmlFor="policy-cap">Kapasitas Standar Siswa per Sesi (Soft Cap)</Label>
            <Input
              id="policy-cap"
              type="number"
              min={1}
              max={50}
              className="tabular-nums"
              {...register('defaultMaxSlotCapacity', { valueAsNumber: true })}
            />
            <p className="text-xs text-[var(--muted-foreground)]">
              Standar Sakamoto: 5 siswa (termasuk kursi siswa Cuti). Melebihi batas memunculkan
              peringatan dengan opsi override Admin.
            </p>
            {errors.defaultMaxSlotCapacity && (
              <p className="text-xs text-[var(--destructive)]">
                {errors.defaultMaxSlotCapacity.message}
              </p>
            )}
          </div>

          <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-muted)]/40 p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Label htmlFor="policy-ehb">Tampilkan Skor Angka EHB di Rapor Orang Tua</Label>
                <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">
                  {showEhbNumericScore
                    ? 'Mode Skor Angka: Skor EHB lulus ditampilkan sebagai angka eksplisit (contoh: "Nilai EHB: 80"). Skor < 70 tetap disembunyikan.'
                    : 'Mode Predikat: Skor angka disembunyikan dan dikonversi otomatis (70–89 → Very Good, 90–100 → Excellent).'}
                </p>
              </div>
              <Switch
                id="policy-ehb"
                checked={showEhbNumericScore}
                onCheckedChange={(checked) => setValue('showEhbNumericScore', checked)}
              />
            </div>

            <div className="flex items-start justify-between gap-4 border-t border-[var(--border)] pt-4">
              <div>
                <Label htmlFor="policy-top3">Batasi 3 Predikat Teratas pada Form Rapor</Label>
                <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">
                  {restrictTop3Predicates
                    ? 'Guru hanya memilih Excellent, Very Good, atau Good pada form rapor cabang ini.'
                    : 'Guru dapat menggunakan 5 predikat resmi (Excellent, Very Good, Good, Fair, Need Improvement).'}
                </p>
              </div>
              <Switch
                id="policy-top3"
                checked={restrictTop3Predicates}
                onCheckedChange={(checked) => setValue('restrictTop3Predicates', checked)}
              />
            </div>

            <div className="flex items-start justify-between gap-4 border-t border-[var(--border)] pt-4">
              <div>
                <Label htmlFor="policy-active">Status Operasional Cabang Aktif</Label>
                <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                  Menonaktifkan cabang tidak menghapus histori staf maupun ruangan.
                </p>
              </div>
              <Switch
                id="policy-active"
                checked={isActive}
                onCheckedChange={(checked) => setValue('isActive', checked)}
              />
            </div>
          </div>

          <div className="flex justify-end border-t border-[var(--border)] pt-4">
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Menyimpan...' : 'Simpan Kebijakan'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export function BranchDetailPage() {
  const { id = '' } = useParams<{ id: string }>();

  const branchQuery = useQuery({
    queryKey: queryKeys.branches.detail(id),
    queryFn: () => sakuraApi.branches.get(id),
    enabled: Boolean(id),
  });

  const waSessionsQuery = useQuery({
    queryKey: queryKeys.whatsapp.sessions,
    queryFn: () => sakuraApi.whatsapp.sessions.list(),
    retry: false,
  });

  if (branchQuery.isLoading) {
    return (
      <div className="space-y-4" aria-label="Memuat detail cabang">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-14 w-2/3" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (branchQuery.isError || !branchQuery.data) {
    return (
      <div>
        <Link
          to="/branches"
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Cabang
        </Link>
        <ErrorState
          title="Cabang tidak dapat dimuat"
          message={extractErrorMessage(branchQuery.error, 'Cabang tidak ditemukan.')}
          onRetry={() => void branchQuery.refetch()}
        />
      </div>
    );
  }

  const branch = branchQuery.data;

  const branchWaSession = waSessionsQuery.data?.sessions.find((s) => s.branchId === branch.id);
  const waMeta = branchWaSession ? getSessionStatusMeta(branchWaSession.status) : null;

  return (
    <div>
      <PageHeader
        backLink={
          <Link
            to="/branches"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Daftar Cabang
          </Link>
        }
        title={branch.name}
        description={
          branch.legalEntityName
            ? `${branch.code} · ${branch.legalEntityName}`
            : `Kode cabang: ${branch.code}`
        }
        action={
          <div className="flex items-center gap-2">
            <Badge variant="primary">{branch.code}</Badge>
            <Badge variant={branch.isActive ? 'success' : 'neutral'}>
              {branch.isActive ? 'Aktif' : 'Nonaktif'}
            </Badge>
          </div>
        }
      />

      <Card className="mb-6">
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-3">
            <MessageSquare className="h-5 w-5 text-[var(--primary)]" />
            <div>
              <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                <span>Koneksi WhatsApp Cabang</span>
                {waMeta && <Badge variant={waMeta.variant}>{waMeta.label}</Badge>}
              </div>
              <p className="text-xs text-[var(--muted-foreground)]">
                {branchWaSession
                  ? `Sesi ${branchWaSession.sessionName}${branchWaSession.connectedPhone ? ` · ${branchWaSession.connectedPhone}` : ''}`
                  : 'Kelola sesi WAHA Core, tautkan perangkat via QR/Pairing Code, dan pantau pesan masuk.'}
              </p>
            </div>
          </div>
          <Button variant="secondary" size="sm" asChild>
            <Link to="/whatsapp/sessions">Kelola WhatsApp</Link>
          </Button>
        </CardContent>
      </Card>

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile">
            <Building2 className="h-4 w-4" />
            Profil &amp; Rekening
          </TabsTrigger>
          <TabsTrigger value="policies">
            <SlidersHorizontal className="h-4 w-4" />
            Kebijakan &amp; Rapor
          </TabsTrigger>
          <TabsTrigger value="rooms">
            <DoorOpen className="h-4 w-4" />
            Ruangan (Opsional)
            <span className="tabular-nums rounded-full bg-[var(--surface-muted)] px-1.5 py-0.5 text-[11px] font-semibold">
              {branch.activeRoomsCount}
            </span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <BranchProfileForm branch={branch} />
        </TabsContent>

        <TabsContent value="policies">
          <BranchPoliciesForm branch={branch} />
        </TabsContent>

        <TabsContent value="rooms">
          <BranchRoomsTab branchId={branch.id} branchCode={branch.code} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
