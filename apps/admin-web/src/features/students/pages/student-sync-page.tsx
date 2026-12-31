import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardPaste,
  Copy,
  Download,
  FileSpreadsheet,
  History,
  Info,
  Link2,
  Pencil,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Upload,
  Users,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  isGlobalRole,
  type ExtractSyncSourceResponse,
  type GoogleSheetInspectResponse,
  type StudentSyncColumnMapping,
  type StudentSyncCommitResponse,
  type StudentSyncPreviewResponse,
  type SyncMissingInSheetStudentDto,
  type SyncPreviewRow,
  type SyncRowOverride,
  type SyncSourceType,
} from '@sakura/shared';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  ErrorState,
  Input,
  Label,
  PageHeader,
  Select,
  Skeleton,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@sakura/ui';
import { useAuth } from '../../auth/auth-context';
import { sakuraApi } from '../../../lib/api';
import { queryKeys } from '../../../lib/query-keys';
import { extractErrorMessage } from '../../organization/view-models';
import { SyncRowEditDialog } from '../components/sync-row-edit-dialog';
import {
  SYNC_FIELD_DESCRIPTORS,
  buildFollowUpCsv,
  collectUniqueConfirmationCodes,
  filterPreviewRows,
  getSyncRowStatusMeta,
  type SyncPreviewFilter,
} from '../sync-view-models';

type WizardStep = 1 | 2 | 3 | 4;

const STEP_LABELS: Array<{ step: WizardStep; title: string }> = [
  { step: 1, title: 'Sumber Data' },
  { step: 2, title: 'Pemetaan Kolom' },
  { step: 3, title: 'Pratinjau & Perbaikan' },
  { step: 4, title: 'Hasil' },
];

export function StudentSyncPage() {
  const { effectiveUser } = useAuth();
  const queryClient = useQueryClient();
  const isGlobal = effectiveUser ? isGlobalRole(effectiveUser.role) : false;

  const [selectedBranchId, setSelectedBranchId] = useState<string>(effectiveUser?.branchId ?? '');
  const [step, setStep] = useState<WizardStep>(1);

  // Source state
  const [sourceTab, setSourceTab] = useState<SyncSourceType>('GOOGLE_SHEET');
  const [sheetUrl, setSheetUrl] = useState('');
  const [inspectedSheet, setInspectedSheet] = useState<GoogleSheetInspectResponse | null>(null);
  const [selectedSheetName, setSelectedSheetName] = useState('');
  const [selectedGid, setSelectedGid] = useState('');
  const [headerRowIndex, setHeaderRowIndex] = useState(0); // 0 = auto-detect
  const [pasteText, setPasteText] = useState('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Options
  const [onlyActiveAndLeave, setOnlyActiveAndLeave] = useState(true);
  const [useAiAssist, setUseAiAssist] = useState(false);
  const [aiTouchedByUser, setAiTouchedByUser] = useState(false);
  const [saveProfileOnProceed, setSaveProfileOnProceed] = useState(true);

  // Extracted + Mapping state
  const [extracted, setExtracted] = useState<ExtractSyncSourceResponse | null>(null);
  const [columnMapping, setColumnMapping] = useState<StudentSyncColumnMapping>({});
  const [aiMappingNote, setAiMappingNote] = useState<string | null>(null);

  // Preview + Interactive Fix / Confirm state
  const [previewData, setPreviewData] = useState<StudentSyncPreviewResponse | null>(null);
  const [rowOverrides, setRowOverrides] = useState<Record<number, SyncRowOverride>>({});
  const [confirmedByRow, setConfirmedByRow] = useState<Record<number, string[]>>({});
  const [skippedRows, setSkippedRows] = useState<Record<number, boolean>>({});
  const [filter, setFilter] = useState<SyncPreviewFilter>('ALL');
  const [search, setSearch] = useState('');
  const [editingRow, setEditingRow] = useState<SyncPreviewRow | null>(null);
  const [confirmAllOpen, setConfirmAllOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [showOnlyMissing, setShowOnlyMissing] = useState(false);
  const [missingDeactivateTarget, setMissingDeactivateTarget] =
    useState<SyncMissingInSheetStudentDto | null>(null);

  // Result state
  const [commitResult, setCommitResult] = useState<StudentSyncCommitResponse | null>(null);

  // Queries
  const branchesQuery = useQuery({
    queryKey: queryKeys.branches.list(),
    queryFn: () => sakuraApi.branches.list(),
    enabled: isGlobal,
  });

  useEffect(() => {
    if (!selectedBranchId && effectiveUser?.branchId) {
      setSelectedBranchId(effectiveUser.branchId);
    } else if (!selectedBranchId && isGlobal && branchesQuery.data?.[0]?.id) {
      setSelectedBranchId(branchesQuery.data[0].id);
    }
  }, [selectedBranchId, effectiveUser?.branchId, isGlobal, branchesQuery.data]);

  const capabilitiesQuery = useQuery({
    queryKey: queryKeys.studentSync.capabilities,
    queryFn: () => sakuraApi.studentSync.capabilities(),
  });

  const profileQuery = useQuery({
    queryKey: queryKeys.studentSync.profile(selectedBranchId),
    queryFn: () => sakuraApi.studentSync.getProfile(selectedBranchId || undefined),
    enabled: Boolean(selectedBranchId) || !isGlobal,
  });

  const gradesQuery = useQuery({
    queryKey: queryKeys.curriculum.grades,
    queryFn: () => sakuraApi.curriculum.listGrades(),
  });

  const teachersQuery = useQuery({
    queryKey: queryKeys.users.list({
      role: 'TEACHER',
      branchId: isGlobal && selectedBranchId ? selectedBranchId : undefined,
      page: 1,
      pageSize: 100,
    }),
    queryFn: () =>
      sakuraApi.users.list({
        role: 'TEACHER',
        ...(isGlobal && selectedBranchId ? { branchId: selectedBranchId } : {}),
        page: 1,
        pageSize: 100,
      }),
    enabled: Boolean(selectedBranchId) || !isGlobal,
  });

  const parentsQuery = useQuery({
    queryKey: queryKeys.parents.list({
      branchId: isGlobal && selectedBranchId ? selectedBranchId : undefined,
      page: 1,
      pageSize: 100,
    }),
    queryFn: () =>
      sakuraApi.parents.list({
        ...(isGlobal && selectedBranchId ? { branchId: selectedBranchId } : {}),
        page: 1,
        pageSize: 100,
      }),
    enabled: step === 3 && (Boolean(selectedBranchId) || !isGlobal),
  });

  // Pre-fill URL/options from saved profile
  useEffect(() => {
    const p = profileQuery.data?.profile;
    if (!p) return;
    if (p.googleSheetUrl && !sheetUrl) setSheetUrl(p.googleSheetUrl);
    if (p.googleSheetName && !selectedSheetName) setSelectedSheetName(p.googleSheetName);
    if (p.googleSheetGid && !selectedGid) setSelectedGid(p.googleSheetGid);
    setHeaderRowIndex(p.headerRowIndex || 1);
    setOnlyActiveAndLeave(p.onlyActiveAndLeave);
  }, [profileQuery.data?.profile]);

  const savedProfile = profileQuery.data?.profile ?? null;
  const recentRuns = profileQuery.data?.recentRuns ?? [];
  const caps = capabilitiesQuery.data;

  // Auto-enable AI Assist by default when the AI service is detected as healthy
  useEffect(() => {
    if (!aiTouchedByUser && caps?.agyAssist.healthy) {
      setUseAiAssist(true);
    }
  }, [caps?.agyAssist.healthy, aiTouchedByUser]);

  // Mutations
  const inspectMutation = useMutation({
    mutationFn: (url: string) => sakuraApi.studentSync.inspectGoogleSheet({ url }),
    onSuccess: (data) => {
      setInspectedSheet(data);
      const defaultSheet =
        data.sheets.find((s) => s.sheetId === data.defaultGid) ?? data.sheets[0];
      if (defaultSheet) {
        setSelectedSheetName(defaultSheet.title);
        setSelectedGid(defaultSheet.sheetId);
      }
      toast.success(`Google Sheet "${data.title}" berhasil terhubung (${data.sheets.length} tab).`);
    },
    onError: (err) => toast.error(extractErrorMessage(err, 'Gagal memeriksa Google Sheet.')),
  });

  const runPreviewMutation = useMutation({
    mutationFn: (params: {
      headers: string[];
      rows: string[][];
      mapping: StudentSyncColumnMapping;
      overrides?: Record<number, SyncRowOverride>;
      ai?: boolean;
    }) =>
      sakuraApi.studentSync.preview({
        branchId: isGlobal && selectedBranchId ? selectedBranchId : undefined,
        headers: params.headers,
        rows: params.rows,
        columnMapping: params.mapping,
        onlyActiveAndLeave,
        useAiAssist: params.ai ?? useAiAssist,
        rowOverrides: params.overrides
          ? Object.fromEntries(Object.entries(params.overrides).map(([k, v]) => [k, v]))
          : undefined,
      }),
    onSuccess: (data) => {
      setPreviewData(data);
      setShowOnlyMissing(false);
      setStep(3);
      if (data.aiAssist.requested && !data.aiAssist.used && data.aiAssist.fallbackReason) {
        toast.warning(`Bantuan AI tidak tersedia (${data.aiAssist.fallbackReason}). Memakai aturan standar.`);
      } else if (data.aiAssist.used) {
        toast.success(`Asisten AI membantu merapikan ${data.aiAssist.cleanedCount} baris kotor.`);
      }
    },
    onError: (err) => toast.error(extractErrorMessage(err, 'Gagal membuat pratinjau sinkronisasi.')),
  });

  const extractMutation = useMutation({
    mutationFn: async (opts?: {
      overrideUrl?: string;
      overrideSheetName?: string;
      overrideGid?: string;
      overrideHeaderRow?: number;
      skipToPreviewWithProfile?: boolean;
    }) => {
      let data: ExtractSyncSourceResponse;
      if (opts?.overrideUrl || sourceTab === 'GOOGLE_SHEET') {
        data = await sakuraApi.studentSync.extractJson({
          branchId: isGlobal && selectedBranchId ? selectedBranchId : undefined,
          sourceType: 'GOOGLE_SHEET',
          googleSheetUrl: opts?.overrideUrl ?? sheetUrl,
          sheetName: opts?.overrideSheetName ?? (selectedSheetName || undefined),
          gid: opts?.overrideGid ?? (selectedGid || undefined),
          headerRowIndex:
            (opts?.overrideHeaderRow ?? headerRowIndex) >= 1
              ? (opts?.overrideHeaderRow ?? headerRowIndex)
              : undefined,
        });
      } else if (sourceTab === 'PASTE') {
        data = await sakuraApi.studentSync.extractJson({
          branchId: isGlobal && selectedBranchId ? selectedBranchId : undefined,
          sourceType: 'PASTE',
          rawText: pasteText,
          headerRowIndex: headerRowIndex >= 1 ? headerRowIndex : undefined,
        });
      } else {
        if (!uploadedFile) throw new Error('Pilih file .xlsx, .csv, atau .tsv terlebih dahulu.');
        data = await sakuraApi.studentSync.extractFile({
          file: uploadedFile,
          filename: uploadedFile.name,
          branchId: isGlobal && selectedBranchId ? selectedBranchId : undefined,
          sheetName: selectedSheetName || undefined,
          headerRowIndex: headerRowIndex >= 1 ? headerRowIndex : undefined,
        });
      }
      return { data, skipToPreviewWithProfile: opts?.skipToPreviewWithProfile === true };
    },
    onSuccess: ({ data, skipToPreviewWithProfile }) => {
      setExtracted(data);
      if (data.detectedHeaderRowIndex) {
        setHeaderRowIndex(data.detectedHeaderRowIndex);
      }
      setRowOverrides({});
      setConfirmedByRow({});
      setSkippedRows({});
      setAiMappingNote(null);

      // Prefer saved column mapping keys that still exist in current headers
      const headerSet = new Set(data.headers);
      const mergedMapping: StudentSyncColumnMapping = { ...data.suggestedMapping };
      if (savedProfile?.columnMapping) {
        for (const [key, value] of Object.entries(savedProfile.columnMapping)) {
          if (value && headerSet.has(value)) {
            mergedMapping[key as keyof StudentSyncColumnMapping] = value;
          }
        }
      }
      setColumnMapping(mergedMapping);

      if (skipToPreviewWithProfile && mergedMapping.fullName && mergedMapping.grade) {
        toast.success(`Berhasil menarik ${data.totalExtractedRows} baris. Memuat pratinjau...`);
        runPreviewMutation.mutate({
          headers: data.headers,
          rows: data.rows,
          mapping: mergedMapping,
          overrides: {},
        });
      } else {
        setStep(2);
        toast.success(
          data.detectedHeaderRowIndex
            ? `Berhasil membaca ${data.totalExtractedRows} baris (header di baris ${data.detectedHeaderRowIndex}).`
            : `Berhasil membaca ${data.totalExtractedRows} baris data.`,
        );
      }
    },
    onError: (err) => toast.error(extractErrorMessage(err, 'Gagal membaca sumber data.')),
  });

  const aiMappingMutation = useMutation({
    mutationFn: () => {
      if (!extracted) throw new Error('Data belum diekstrak.');
      return sakuraApi.studentSync.aiSuggestMapping({
        branchId: isGlobal && selectedBranchId ? selectedBranchId : undefined,
        headers: extracted.headers,
        sampleRows: extracted.rows.slice(0, 5),
      });
    },
    onSuccess: (res) => {
      setColumnMapping((prev) => ({ ...prev, ...res.mapping }));
      setAiMappingNote(res.notes ?? (res.usedAi ? 'Pemetaan kolom diperbarui oleh AI.' : res.fallbackReason));
      if (res.usedAi) toast.success('Pemetaan kolom berhasil dideteksi oleh Asisten AI.');
      else toast.warning(res.fallbackReason ?? 'AI tidak tersedia, menggunakan aturan standar.');
    },
    onError: (err) => toast.error(extractErrorMessage(err, 'Gagal menjalankan deteksi kolom AI.')),
  });

  const saveProfileMutation = useMutation({
    mutationFn: () =>
      sakuraApi.studentSync.saveProfile({
        branchId: isGlobal && selectedBranchId ? selectedBranchId : undefined,
        name: 'Default',
        sourceType: extracted?.sourceType ?? sourceTab,
        googleSheetUrl: sheetUrl.trim() || null,
        googleSpreadsheetId: extracted?.spreadsheetId ?? inspectedSheet?.spreadsheetId ?? null,
        googleSheetName: extracted?.selectedSheetName ?? (selectedSheetName || null),
        googleSheetGid: selectedGid || null,
        headerRowIndex: Math.max(1, extracted?.detectedHeaderRowIndex ?? headerRowIndex),
        columnMapping,
        onlyActiveAndLeave,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.studentSync.profile(selectedBranchId) });
    },
  });

  const commitMutation = useMutation({
    mutationFn: () => {
      if (!previewData || !extracted) throw new Error('Pratinjau belum siap.');
      const targetRows = previewData.rows
        .filter((r) => r.status !== 'FILTERED_OUT')
        .map((r) => {
          const isSkipped = Boolean(skippedRows[r.rowNumber]);
          const confirmed = confirmedByRow[r.rowNumber] ?? [];
          const hasUnconfirmed = r.confirmations.some((c) => !confirmed.includes(c.code));
          const canApply =
            !isSkipped &&
            r.status !== 'NEEDS_MANUAL_FIX' &&
            r.status !== 'UNCHANGED' &&
            !hasUnconfirmed;
          return {
            rowNumber: r.rowNumber,
            decision: canApply ? ('APPLY' as const) : ('SKIP' as const),
            confirmedCodes: confirmed,
            keepExistingParentContact: rowOverrides[r.rowNumber]?.keepExistingParentContact,
            rawCells: r.rawCells,
            override: rowOverrides[r.rowNumber],
            ...(r.aiCleaned && !rowOverrides[r.rowNumber] ? { draft: r.draft } : {}),
          };
        });

      return sakuraApi.studentSync.commit({
        branchId: isGlobal && selectedBranchId ? selectedBranchId : undefined,
        profileId: savedProfile?.id ?? null,
        sourceType: extracted.sourceType,
        sourceLabel: extracted.sourceLabel,
        usedAiAssist: previewData.aiAssist.used,
        headers: extracted.headers,
        columnMapping,
        onlyActiveAndLeave,
        rows: targetRows,
      });
    },
    onSuccess: async (res) => {
      setCommitResult(res);
      setStep(4);
      toast.success(
        `Sinkronisasi selesai: ${res.createdCount} baru, ${res.updatedCount} diperbarui.`,
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.students.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.parents.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.studentSync.profile(selectedBranchId) }),
      ]);
    },
    onError: (err) => toast.error(extractErrorMessage(err, 'Gagal menerapkan sinkronisasi.')),
  });

  const handleProceedToPreview = async () => {
    if (!extracted) return;
    if (!columnMapping.fullName || !columnMapping.grade) {
      toast.error('Kolom wajib "Nama Lengkap Siswa" dan "Kelas / Tingkat Sekolah" harus dipetakan.');
      return;
    }
    if (saveProfileOnProceed) {
      await saveProfileMutation.mutateAsync().catch(() => undefined);
    }
    runPreviewMutation.mutate({
      headers: extracted.headers,
      rows: extracted.rows,
      mapping: columnMapping,
      overrides: rowOverrides,
    });
  };

  const handleSaveRowOverride = (rowNumber: number, override: SyncRowOverride) => {
    const nextOverrides = { ...rowOverrides, [rowNumber]: override };
    setRowOverrides(nextOverrides);
    if (extracted) {
      runPreviewMutation.mutate({
        headers: extracted.headers,
        rows: extracted.rows,
        mapping: columnMapping,
        overrides: nextOverrides,
        ai: false,
      });
    }
  };

  const toggleRowConfirmation = (rowNumber: number, code: string) => {
    setConfirmedByRow((prev) => {
      const current = prev[rowNumber] ?? [];
      const next = current.includes(code)
        ? current.filter((c) => c !== code)
        : [...current, code];
      return { ...prev, [rowNumber]: next };
    });
  };

  const deactivateMissingMutation = useMutation({
    mutationFn: (studentId: string) =>
      sakuraApi.students.update(studentId, { status: 'INACTIVE' }),
    onSuccess: async (_updated, studentId) => {
      setPreviewData((prev) => {
        if (!prev) return prev;
        const nextMissing = prev.missingInSheet.filter((s) => s.id !== studentId);
        return {
          ...prev,
          missingInSheet: nextMissing,
          summary: {
            ...prev.summary,
            missingInSheetCount: nextMissing.length,
          },
        };
      });
      setMissingDeactivateTarget(null);
      toast.success('Status siswa berhasil diubah menjadi Tidak Aktif.');
      await queryClient.invalidateQueries({ queryKey: queryKeys.students.all });
    },
    onError: (err) => toast.error(extractErrorMessage(err, 'Gagal mengubah status siswa.')),
  });

  const handleConfirmAll = () => {
    if (!previewData) return;
    const next: Record<number, string[]> = { ...confirmedByRow };
    for (const r of previewData.rows) {
      if (r.confirmations.length > 0 && !skippedRows[r.rowNumber]) {
        next[r.rowNumber] = r.confirmations.map((c) => c.code);
      }
    }
    setConfirmedByRow(next);
    setConfirmAllOpen(false);
    toast.success('Seluruh peringatan aktif telah dikonfirmasi.');
  };

  const handleDownloadFollowUp = () => {
    if (!commitResult) return;
    const csv = buildFollowUpCsv(commitResult.results);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hasil-sinkronisasi-${commitResult.runId.slice(0, 8)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredRows = useMemo(
    () => (previewData ? filterPreviewRows(previewData.rows, filter, search) : []),
    [previewData, filter, search],
  );

  const missingStudents = previewData?.missingInSheet ?? [];
  const filteredMissingStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return missingStudents;
    return missingStudents.filter((s) =>
      [s.fullName, s.nickname ?? '', s.nis ?? '', s.parentName ?? '', s.parentPhoneWhatsapp ?? '', s.primaryTeacherLabel ?? '']
        .join(' ')
        .toLowerCase()
        .includes(q),
    );
  }, [missingStudents, search]);

  const uniqueConfirmations = useMemo(
    () =>
      previewData
        ? collectUniqueConfirmationCodes(
            previewData.rows.filter((r) => !skippedRows[r.rowNumber] && r.status !== 'FILTERED_OUT'),
          )
        : [],
    [previewData, skippedRows],
  );

  const commitStats = useMemo(() => {
    if (!previewData) return { readyApply: 0, blockedUnconfirmed: 0, blockedError: 0, skipped: 0 };
    let readyApply = 0;
    let blockedUnconfirmed = 0;
    let blockedError = 0;
    let skipped = 0;
    for (const r of previewData.rows) {
      if (r.status === 'FILTERED_OUT' || r.status === 'UNCHANGED') continue;
      if (skippedRows[r.rowNumber]) {
        skipped++;
        continue;
      }
      if (r.status === 'NEEDS_MANUAL_FIX') {
        blockedError++;
        continue;
      }
      const conf = confirmedByRow[r.rowNumber] ?? [];
      if (r.confirmations.some((c) => !conf.includes(c.code))) {
        blockedUnconfirmed++;
        continue;
      }
      readyApply++;
    }
    return { readyApply, blockedUnconfirmed, blockedError, skipped };
  }, [previewData, skippedRows, confirmedByRow]);

  const sampleValueByHeader = useMemo(() => {
    const map = new Map<string, string>();
    if (!extracted) return map;
    for (let i = 0; i < extracted.headers.length; i++) {
      const h = extracted.headers[i];
      if (!h) continue;
      const sample = extracted.rows.find((r) => (r[i] ?? '').trim().length > 0)?.[i] ?? '';
      map.set(h, sample);
    }
    return map;
  }, [extracted]);

  return (
    <div className="space-y-6 pb-24">
      <PageHeader
        title="Sinkronisasi Data Siswa"
        description="Tarik data siswa dari Google Sheets (read-only), file Excel/CSV/TSV, atau tempel tabel dengan deteksi header otomatis, bantuan AI, dan pratinjau diff sebelum disimpan."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" asChild>
              <Link to="/students">
                <ArrowLeft className="h-4 w-4" />
                Kembali ke Siswa
              </Link>
            </Button>
            <Button variant="secondary" onClick={() => setHistoryOpen(true)}>
              <History className="h-4 w-4" />
              Riwayat ({recentRuns.length})
            </Button>
          </div>
        }
      />

      {/* Branch Selector + Live Integration Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-3.5">
        <div className="flex flex-wrap items-center gap-3">
          {isGlobal && (
            <div className="flex items-center gap-2">
              <Label htmlFor="sync-branch-select" className="text-xs font-medium text-[var(--muted-foreground)]">
                Cabang Tujuan:
              </Label>
              <Select
                id="sync-branch-select"
                className="w-48"
                value={selectedBranchId}
                onChange={(e) => {
                  setSelectedBranchId(e.target.value);
                  setStep(1);
                  setPreviewData(null);
                  setExtracted(null);
                }}
              >
                {(branchesQuery.data ?? []).map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.code} — {b.name}
                  </option>
                ))}
              </Select>
            </div>
          )}
          {!isGlobal && effectiveUser?.branchCode && (
            <Badge variant="outline">Cabang Aktif: {effectiveUser.branchCode}</Badge>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {capabilitiesQuery.isLoading ? (
            <Skeleton className="h-6 w-48" />
          ) : (
            <>
              <Badge variant={caps?.googleSheets.serviceAccountConfigured ? 'success' : 'neutral'}>
                <FileSpreadsheet className="mr-1 h-3 w-3" />
                {caps?.googleSheets.serviceAccountConfigured
                  ? 'Google Sheets SA Aktif'
                  : 'Google Sheets (Link Publik / CSV)'}
              </Badge>
              <Badge
                variant={
                  caps?.agyAssist.healthy
                    ? 'success'
                    : caps?.agyAssist.configured
                      ? 'warning'
                      : 'outline'
                }
              >
                <Sparkles className="mr-1 h-3 w-3" />
                {caps?.agyAssist.healthy
                  ? 'Asisten AI Siap'
                  : caps?.agyAssist.configured
                    ? 'Asisten AI Offline (Fallback Lokal)'
                    : 'Asisten AI Opsional'}
              </Badge>
            </>
          )}
        </div>
      </div>

      {/* Stepper */}
      <nav aria-label="Tahapan sinkronisasi" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STEP_LABELS.map((item) => {
          const isCurrent = step === item.step;
          const isDone = step > item.step;
          return (
            <button
              key={item.step}
              type="button"
              disabled={
                (item.step === 2 && !extracted) ||
                (item.step === 3 && !previewData) ||
                (item.step === 4 && !commitResult)
              }
              onClick={() => setStep(item.step)}
              className={`flex min-h-[44px] items-center gap-2.5 rounded-[var(--radius-sm)] border px-3 py-2 text-left text-xs font-medium transition-colors disabled:opacity-50 ${
                isCurrent
                  ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                  : isDone
                    ? 'border-[var(--success)]/40 bg-[var(--success)]/10 text-[var(--foreground)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted-foreground)]'
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${
                  isCurrent
                    ? 'bg-[var(--primary)] text-white'
                    : isDone
                      ? 'bg-[var(--success)] text-white'
                      : 'bg-[var(--surface-muted)] text-[var(--muted-foreground)]'
                }`}
              >
                {isDone ? <Check className="h-3.5 w-3.5" /> : item.step}
              </span>
              <span className="truncate">{item.title}</span>
            </button>
          );
        })}
      </nav>

      {/* Error state if profile fails */}
      {profileQuery.isError && (
        <ErrorState
          message={extractErrorMessage(profileQuery.error, 'Gagal memuat profil sinkronisasi cabang.')}
          onRetry={() => void profileQuery.refetch()}
        />
      )}

      {/* ==================== STEP 1: SUMBER DATA ==================== */}
      {step === 1 && (
        <div className="space-y-4">
          {savedProfile?.googleSheetUrl && (
            <Card className="border-[var(--primary)]/30 bg-[var(--primary-soft)]/30">
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
                    <Link2 className="h-4 w-4 text-[var(--primary)]" />
                    Google Sheet Cabang Tersimpan
                  </div>
                  <div className="text-xs text-[var(--muted-foreground)]">
                    Tab: <strong>{savedProfile.googleSheetName ?? 'Default'}</strong> · Terakhir sinkron:{' '}
                    {savedProfile.lastSyncedAt
                      ? new Intl.DateTimeFormat('id-ID', {
                          timeZone: 'Asia/Jakarta',
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        }).format(new Date(savedProfile.lastSyncedAt)) + ' WIB'
                      : 'Belum pernah'}
                  </div>
                </div>
                <Button
                  className="min-h-[44px] shrink-0"
                  disabled={extractMutation.isPending || runPreviewMutation.isPending}
                  onClick={() =>
                    extractMutation.mutate({
                      overrideUrl: savedProfile.googleSheetUrl!,
                      overrideSheetName: savedProfile.googleSheetName ?? undefined,
                      overrideGid: savedProfile.googleSheetGid ?? undefined,
                      overrideHeaderRow: savedProfile.headerRowIndex,
                      skipToPreviewWithProfile: true,
                    })
                  }
                >
                  <RefreshCw className={`h-4 w-4 ${extractMutation.isPending ? 'animate-spin' : ''}`} />
                  Tarik &amp; Pratinjau Sekarang
                </Button>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>1. Pilih Sumber Data Siswa</CardTitle>
              <CardDescription>
                Hubungkan langsung Google Sheet cabang (read-only), unggah file spreadsheet, atau tempel tabel langsung dari browser.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <Tabs value={sourceTab} onValueChange={(v) => setSourceTab(v as SyncSourceType)}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="GOOGLE_SHEET" className="min-h-[44px]">
                    <Link2 className="mr-1.5 h-4 w-4" />
                    <span className="hidden sm:inline">Google Sheets</span>
                    <span className="sm:hidden">Sheets</span>
                  </TabsTrigger>
                  <TabsTrigger value="FILE_UPLOAD" className="min-h-[44px]">
                    <Upload className="mr-1.5 h-4 w-4" />
                    <span className="hidden sm:inline">Upload File</span>
                    <span className="sm:hidden">File</span>
                  </TabsTrigger>
                  <TabsTrigger value="PASTE" className="min-h-[44px]">
                    <ClipboardPaste className="mr-1.5 h-4 w-4" />
                    <span className="hidden sm:inline">Tempel Tabel</span>
                    <span className="sm:hidden">Tempel</span>
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="GOOGLE_SHEET" className="space-y-4 pt-4">
                  <div className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/60 p-3 text-xs leading-relaxed text-[var(--muted-foreground)]">
                    {caps?.googleSheets.serviceAccountConfigured && caps.googleSheets.serviceAccountEmail ? (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span>
                          Bagikan Google Sheet cabang sebagai <strong>Viewer (Read-Only)</strong> ke email:{' '}
                          <code className="rounded bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[var(--foreground)]">
                            {caps.googleSheets.serviceAccountEmail}
                          </code>
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            void navigator.clipboard.writeText(caps.googleSheets.serviceAccountEmail!);
                            toast.success('Email Service Account disalin.');
                          }}
                        >
                          <Copy className="h-3.5 w-3.5" />
                          Salin Email
                        </Button>
                      </div>
                    ) : (
                      <span>
                        Mode baca tautan publik aktif: setel izin berbagi Google Sheet ke{' '}
                        <strong>&ldquo;Anyone with the link can view&rdquo;</strong>, atau konfigurasi{' '}
                        <code className="font-mono">GOOGLE_SERVICE_ACCOUNT_*</code> di server untuk sheet privat.
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="flex-1 space-y-1.5">
                      <Label htmlFor="sync-gsheet-url">URL atau ID Google Sheet</Label>
                      <Input
                        id="sync-gsheet-url"
                        value={sheetUrl}
                        onChange={(e) => setSheetUrl(e.target.value)}
                        placeholder="https://docs.google.com/spreadsheets/d/.../edit#gid=0"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="secondary"
                      className="min-h-[44px] sm:mt-6"
                      disabled={!sheetUrl.trim() || inspectMutation.isPending}
                      onClick={() => inspectMutation.mutate(sheetUrl)}
                    >
                      <RefreshCw className={`h-4 w-4 ${inspectMutation.isPending ? 'animate-spin' : ''}`} />
                      Periksa Sheet
                    </Button>
                  </div>

                  {inspectedSheet && (
                    <div className="grid grid-cols-1 gap-3 rounded-[var(--radius-sm)] border border-[var(--border)] p-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <Label htmlFor="sync-gsheet-tab">Pilih Tab / Worksheet</Label>
                        <Select
                          id="sync-gsheet-tab"
                          value={selectedSheetName}
                          onChange={(e) => {
                            const title = e.target.value;
                            setSelectedSheetName(title);
                            const hit = inspectedSheet.sheets.find((s) => s.title === title);
                            if (hit) setSelectedGid(hit.sheetId);
                          }}
                        >
                          {inspectedSheet.sheets.map((s) => (
                            <option key={s.sheetId} value={s.title}>
                              {s.title} {s.rowCount !== null ? `(~${s.rowCount} baris)` : ''}
                            </option>
                          ))}
                        </Select>
                      </div>
                      <div className="flex items-end text-xs text-[var(--muted-foreground)]">
                        Judul: <strong className="ml-1 text-[var(--foreground)]">{inspectedSheet.title}</strong>
                      </div>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="FILE_UPLOAD" className="space-y-4 pt-4">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
                    }}
                    className="flex min-h-[140px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[var(--radius-md)] border-2 border-dashed border-[var(--border)] bg-[var(--surface-muted)]/40 p-6 text-center transition-colors hover:border-[var(--primary)]/50"
                  >
                    <Upload className="h-8 w-8 text-[var(--muted-foreground)]" />
                    <div className="text-sm font-medium text-[var(--foreground)]">
                      {uploadedFile ? uploadedFile.name : 'Klik untuk memilih file .xlsx, .csv, atau .tsv'}
                    </div>
                    <div className="text-xs text-[var(--muted-foreground)]">
                      Maksimal 5 MB · Hingga 2.000 baris siswa per sinkronisasi
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".xlsx,.csv,.tsv,.txt"
                      className="hidden"
                      onChange={(e) => setUploadedFile(e.target.files?.[0] ?? null)}
                    />
                  </div>
                </TabsContent>

                <TabsContent value="PASTE" className="space-y-3 pt-4">
                  <Label htmlFor="sync-paste-area">Tempel Data Tabel (Copy langsung dari Google Sheets / Excel)</Label>
                  <textarea
                    id="sync-paste-area"
                    value={pasteText}
                    onChange={(e) => setPasteText(e.target.value)}
                    rows={7}
                    placeholder={'NIS\tNama\tTingkat\tStatus\tNama Orang Tua\tNo Tlp Orang Tua\nSS070280002\tLeandra Mathilda\tGrade 4\tAktif\tAngelia\t08111660976'}
                    className="w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] p-3 font-mono text-xs text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                  />
                </TabsContent>
              </Tabs>

              {/* Common Options */}
              <div className="grid grid-cols-1 gap-4 border-t border-[var(--border)] pt-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="sync-header-row">Baris Header (0 = Otomatis)</Label>
                  <Input
                    id="sync-header-row"
                    type="number"
                    min={0}
                    max={20}
                    value={headerRowIndex}
                    onChange={(e) => setHeaderRowIndex(Math.max(0, Number(e.target.value) || 0))}
                  />
                  <div className="text-[11px] text-[var(--muted-foreground)]">
                    0 = sistem mendeteksi otomatis hingga baris 20
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--border)] px-3 py-2">
                  <div>
                    <div className="text-xs font-semibold">Hanya Aktif &amp; Cuti</div>
                    <div className="text-[11px] text-[var(--muted-foreground)]">Saring siswa lama</div>
                  </div>
                  <Switch
                    checked={onlyActiveAndLeave}
                    onCheckedChange={setOnlyActiveAndLeave}
                    aria-label="Hanya siswa Aktif dan Cuti"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--border)] px-3 py-2">
                  <div>
                    <div className="text-xs font-semibold">Bantuan AI</div>
                    <div className="text-[11px] text-[var(--muted-foreground)]">
                      {caps?.agyAssist.healthy ? 'Aktif otomatis' : 'Rapikan baris kotor'}
                    </div>
                  </div>
                  <Switch
                    checked={useAiAssist}
                    onCheckedChange={(checked) => {
                      setAiTouchedByUser(true);
                      setUseAiAssist(checked);
                    }}
                    aria-label="Gunakan bantuan AI"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  className="min-h-[44px]"
                  disabled={
                    extractMutation.isPending ||
                    (sourceTab === 'GOOGLE_SHEET' && !sheetUrl.trim()) ||
                    (sourceTab === 'FILE_UPLOAD' && !uploadedFile) ||
                    (sourceTab === 'PASTE' && !pasteText.trim())
                  }
                  onClick={() => extractMutation.mutate(undefined)}
                >
                  {extractMutation.isPending ? 'Membaca Data...' : 'Baca Data & Lanjut'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ==================== STEP 2: PEMETAAN KOLOM ==================== */}
      {step === 2 && extracted && (
        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>2. Konfirmasi Pemetaan Kolom</CardTitle>
              <CardDescription>
                Sumber: <strong>{extracted.sourceLabel}</strong> ({extracted.totalExtractedRows} baris
                {extracted.detectedHeaderRowIndex ? ` · header baris ${extracted.detectedHeaderRowIndex}` : ''}).
                Cocokkan kolom sheet ke field SAKURA.
              </CardDescription>
            </div>
            <Button
              variant="secondary"
              className="min-h-[44px]"
              disabled={aiMappingMutation.isPending}
              onClick={() => aiMappingMutation.mutate()}
            >
              <Sparkles className={`h-4 w-4 ${aiMappingMutation.isPending ? 'animate-pulse' : ''}`} />
              {aiMappingMutation.isPending ? 'Mendeteksi...' : 'Deteksi Kolom dengan AI'}
            </Button>
          </CardHeader>
          <CardContent className="space-y-5">
            {aiMappingNote && (
              <div className="flex items-start gap-2 rounded-[var(--radius-sm)] border border-[var(--primary)]/30 bg-[var(--primary-soft)]/50 p-3 text-xs text-[var(--foreground)]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                <span>{aiMappingNote}</span>
              </div>
            )}

            {(['STUDENT', 'ACADEMIC', 'PARENT'] as const).map((group) => (
              <div key={group} className="space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  {group === 'STUDENT'
                    ? 'Identitas Siswa'
                    : group === 'ACADEMIC'
                      ? 'Kelas, Guru & Status'
                      : 'Kontak Orang Tua / Keluarga'}
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {SYNC_FIELD_DESCRIPTORS.filter((f) => f.group === group).map((field) => {
                    const selectedHeader = columnMapping[field.key] ?? '';
                    const sample = selectedHeader ? sampleValueByHeader.get(selectedHeader) : '';
                    return (
                      <div
                        key={field.key}
                        className="rounded-[var(--radius-sm)] border border-[var(--border)] p-3"
                      >
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <Label htmlFor={`map-${field.key}`} className="text-xs font-semibold">
                            {field.label}
                            {field.required && <span className="ml-1 text-[var(--destructive)]">*</span>}
                          </Label>
                          {selectedHeader && <Badge variant="success">Terpetakan</Badge>}
                        </div>
                        <Select
                          id={`map-${field.key}`}
                          value={selectedHeader}
                          onChange={(e) =>
                            setColumnMapping((prev) => ({
                              ...prev,
                              [field.key]: e.target.value || null,
                            }))
                          }
                        >
                          <option value="">-- Tidak dipakai --</option>
                          {extracted.headers.map((h) => (
                            <option key={h} value={h}>
                              {h}
                            </option>
                          ))}
                        </Select>
                        <div className="mt-1 truncate text-[11px] text-[var(--muted-foreground)]">
                          {sample ? (
                            <>Contoh: <span className="font-mono text-[var(--foreground)]">{sample}</span></>
                          ) : (
                            field.hint
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="flex flex-col gap-3 border-t border-[var(--border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5 text-xs">
                <Switch
                  checked={saveProfileOnProceed}
                  onCheckedChange={setSaveProfileOnProceed}
                  aria-label="Simpan profil pemetaan kolom cabang"
                />
                <span>Simpan format &amp; tautan sheet ini sebagai profil cabang untuk sinkronisasi berikutnya</span>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" className="min-h-[44px]" onClick={() => setStep(1)}>
                  <ArrowLeft className="h-4 w-4" />
                  Kembali
                </Button>
                <Button
                  className="min-h-[44px]"
                  disabled={runPreviewMutation.isPending}
                  onClick={() => void handleProceedToPreview()}
                >
                  {runPreviewMutation.isPending ? 'Menganalisis...' : 'Analisis & Pratinjau'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ==================== STEP 3: PRATINJAU, PERBAIKAN & KONFIRMASI ==================== */}
      {step === 3 && previewData && (
        <div className="space-y-4">
          {/* Summary KPI Strip */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
            {(
              [
                { key: 'READY_CREATE', label: 'Siswa Baru', count: previewData.summary.readyCreate, tone: 'text-[var(--success)]' },
                { key: 'READY_UPDATE', label: 'Perbarui', count: previewData.summary.readyUpdate, tone: 'text-[var(--primary)]' },
                { key: 'NEEDS_CONFIRMATION', label: 'Perlu Konfirmasi', count: previewData.summary.needsConfirmation, tone: 'text-[var(--warning)]' },
                { key: 'NEEDS_MANUAL_FIX', label: 'Perlu Diperbaiki', count: previewData.summary.needsManualFix, tone: 'text-[var(--destructive)]' },
                { key: 'AUTO_FIXED', label: 'Auto-Fixed', count: previewData.summary.autoFixedRows, tone: 'text-[var(--foreground)]' },
                { key: 'UNCHANGED', label: 'Tidak Berubah', count: previewData.summary.unchanged, tone: 'text-[var(--muted-foreground)]' },
              ] as const
            ).map((kpi) => (
              <button
                key={kpi.key}
                type="button"
                onClick={() => {
                  setShowOnlyMissing(false);
                  setFilter(filter === kpi.key ? 'ALL' : kpi.key);
                }}
                className={`rounded-[var(--radius-sm)] border p-3 text-left transition-colors ${
                  !showOnlyMissing && filter === kpi.key
                    ? 'border-[var(--primary)] bg-[var(--primary-soft)]'
                    : 'border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-muted)]/60'
                }`}
              >
                <div className={`text-2xl font-bold tabular-nums ${kpi.tone}`}>{kpi.count}</div>
                <div className="text-[11px] font-medium text-[var(--muted-foreground)]">{kpi.label}</div>
              </button>
            ))}

            <button
              type="button"
              onClick={() => setShowOnlyMissing((prev) => !prev)}
              className={`rounded-[var(--radius-sm)] border p-3 text-left transition-colors ${
                showOnlyMissing
                  ? 'border-[var(--warning)] bg-[var(--warning)]/15'
                  : 'border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-muted)]/60'
              }`}
            >
              <div
                className={`text-2xl font-bold tabular-nums ${
                  missingStudents.length > 0
                    ? 'text-[var(--warning)]'
                    : 'text-[var(--muted-foreground)]'
                }`}
              >
                {missingStudents.length}
              </div>
              <div className="text-[11px] font-medium text-[var(--muted-foreground)]">Hanya di SAKURA</div>
            </button>
          </div>

          {/* Non-destructive Missing-in-Sheet Banner */}
          {!showOnlyMissing && missingStudents.length > 0 && (
            <div className="flex flex-col gap-2 rounded-[var(--radius-sm)] border border-[var(--warning)]/40 bg-[var(--warning)]/10 p-3 text-xs sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warning)]" />
                <span>
                  Terdeteksi <strong>{missingStudents.length} siswa Aktif/Cuti</strong> yang ada di SAKURA tetapi tidak muncul di Google Sheet ini. Data mereka <strong>tidak dihapus atau diubah otomatis</strong>.
                </span>
              </div>
              <Button
                size="sm"
                variant="secondary"
                className="min-h-[36px] shrink-0"
                onClick={() => setShowOnlyMissing(true)}
              >
                Lihat Daftar ({missingStudents.length})
              </Button>
            </div>
          )}

          {/* Toolbar */}
          <Card>
            <CardContent className="flex flex-col gap-3 p-3.5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama, NIS, WA, guru, baris..."
                  className="w-60"
                />
                <Select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as SyncPreviewFilter)}
                  className="w-48"
                  aria-label="Filter status baris"
                >
                  <option value="ALL">Semua Baris ({previewData.summary.totalRows})</option>
                  <option value="READY_CREATE">Baru ({previewData.summary.readyCreate})</option>
                  <option value="READY_UPDATE">Perbarui ({previewData.summary.readyUpdate})</option>
                  <option value="NEEDS_CONFIRMATION">Perlu Konfirmasi ({previewData.summary.needsConfirmation})</option>
                  <option value="NEEDS_MANUAL_FIX">Perlu Diperbaiki ({previewData.summary.needsManualFix})</option>
                  <option value="AUTO_FIXED">Ada Auto-Fix ({previewData.summary.autoFixedRows})</option>
                  <option value="SIBLING">Kakak/Adik ({previewData.summary.siblingGroupedRows})</option>
                  <option value="UNCHANGED">Tidak Berubah ({previewData.summary.unchanged})</option>
                  <option value="FILTERED_OUT">Disaring ({previewData.summary.filteredOut})</option>
                </Select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  className="min-h-[40px]"
                  disabled={runPreviewMutation.isPending || !extracted}
                  onClick={() => {
                    if (!extracted) return;
                    runPreviewMutation.mutate({
                      headers: extracted.headers,
                      rows: extracted.rows,
                      mapping: columnMapping,
                      overrides: rowOverrides,
                      ai: true,
                    });
                  }}
                >
                  <Sparkles className="h-4 w-4" />
                  Rapikan Baris Kotor dengan AI
                </Button>

                {uniqueConfirmations.length > 0 && (
                  <Button
                    variant="secondary"
                    size="sm"
                    className="min-h-[40px]"
                    onClick={() => setConfirmAllOpen(true)}
                  >
                    <ShieldAlert className="h-4 w-4" />
                    Konfirmasi Semua ({uniqueConfirmations.length} jenis)
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Missing in Sheet View OR Preview Rows */}
          {showOnlyMissing ? (
            <Card>
              <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <AlertTriangle className="h-4 w-4 text-[var(--warning)]" />
                    Siswa Hanya di SAKURA ({filteredMissingStudents.length})
                  </CardTitle>
                  <CardDescription>
                    Siswa masih berstatus Aktif/Cuti di SAKURA namun tidak ditemukan di Google Sheet/file ini. Periksa apakah memang sudah keluar/pindah atau belum tercatat di sheet.
                  </CardDescription>
                </div>
                <Button variant="secondary" size="sm" onClick={() => setShowOnlyMissing(false)}>
                  <ArrowLeft className="h-4 w-4" />
                  Kembali ke Pratinjau Sheet
                </Button>
              </CardHeader>
              <CardContent>
                {filteredMissingStudents.length === 0 ? (
                  <EmptyState
                    title="Semua siswa Aktif/Cuti sudah cocok dengan sheet"
                    description={
                      missingStudents.length === 0
                        ? 'Tidak ada selisih siswa Aktif/Cuti yang hilang dari Google Sheet.'
                        : 'Tidak ada siswa yang sesuai dengan kata kunci pencarian.'
                    }
                  />
                ) : (
                  <>
                    <div className="hidden overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] lg:block">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Siswa</TableHead>
                            <TableHead>Kelas &amp; Guru</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Wali / WhatsApp</TableHead>
                            <TableHead className="w-56 text-right">Aksi Manual</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredMissingStudents.map((st) => (
                            <TableRow key={st.id}>
                              <TableCell>
                                <div className="font-semibold text-[var(--foreground)]">{st.fullName}</div>
                                <div className="font-mono text-xs text-[var(--muted-foreground)]">
                                  {st.nis ?? 'Tanpa NIS'}
                                </div>
                              </TableCell>
                              <TableCell className="text-xs text-[var(--muted-foreground)]">
                                <div>{st.formalSchoolGrade} ({st.activeSakamotoGradeCode})</div>
                                <div>{st.primaryTeacherLabel ?? 'Belum ada guru'}</div>
                              </TableCell>
                              <TableCell>
                                <Badge variant={st.status === 'ACTIVE' ? 'success' : 'warning'}>
                                  {st.status === 'ACTIVE' ? 'Aktif' : 'Cuti'}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-xs text-[var(--muted-foreground)]">
                                <div>{st.parentName ?? '-'}</div>
                                <div className="font-mono">{st.parentPhoneWhatsapp ?? '-'}</div>
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <Button size="sm" variant="ghost" asChild>
                                    <Link to={`/students/${st.id}`}>Detail</Link>
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => setMissingDeactivateTarget(st)}
                                  >
                                    Tandai Tidak Aktif
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>

                    <div className="space-y-3 lg:hidden">
                      {filteredMissingStudents.map((st) => (
                        <div
                          key={st.id}
                          className="space-y-2 rounded-[var(--radius-sm)] border border-[var(--border)] p-3.5 text-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-semibold text-[var(--foreground)]">{st.fullName}</div>
                              <div className="font-mono text-[var(--muted-foreground)]">
                                {st.nis ?? 'Tanpa NIS'} · {st.formalSchoolGrade}
                              </div>
                            </div>
                            <Badge variant={st.status === 'ACTIVE' ? 'success' : 'warning'}>
                              {st.status === 'ACTIVE' ? 'Aktif' : 'Cuti'}
                            </Badge>
                          </div>
                          <div className="text-[var(--muted-foreground)]">
                            Guru: {st.primaryTeacherLabel ?? '-'} · Wali: {st.parentName ?? '-'} ({st.parentPhoneWhatsapp ?? '-'})
                          </div>
                          <div className="flex gap-2 pt-1">
                            <Button size="sm" variant="secondary" className="min-h-[44px] flex-1" asChild>
                              <Link to={`/students/${st.id}`}>Detail</Link>
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              className="min-h-[44px] flex-1"
                              onClick={() => setMissingDeactivateTarget(st)}
                            >
                              Tandai Tidak Aktif
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          ) : filteredRows.length === 0 ? (
            <EmptyState
              title="Tidak ada baris sesuai filter"
              description="Ubah filter status atau kata kunci pencarian untuk melihat baris lain."
            />
          ) : (
            <>
              <div className="hidden overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] lg:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">#</TableHead>
                      <TableHead>Siswa &amp; Keluarga</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Auto-Fix / Diff / Peringatan</TableHead>
                      <TableHead className="w-40 text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRows.map((row) => {
                      const meta = getSyncRowStatusMeta(row.status);
                      const isSkipped = Boolean(skippedRows[row.rowNumber]);
                      const confirmed = confirmedByRow[row.rowNumber] ?? [];
                      return (
                        <TableRow key={row.rowNumber} className={isSkipped ? 'opacity-50' : ''}>
                          <TableCell className="font-mono text-xs tabular-nums">
                            {row.rowNumber}
                          </TableCell>
                          <TableCell className="align-top">
                            <div className="font-semibold text-[var(--foreground)]">
                              {row.draft.fullName || '(Tanpa Nama)'}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
                              {row.draft.nis && <span className="font-mono">{row.draft.nis}</span>}
                              {row.draft.formalSchoolGrade && <span>· {row.draft.formalSchoolGrade}</span>}
                              {row.draft.bookLanguage && <span>· {row.draft.bookLanguage}</span>}
                              {row.draft.primaryTeacherLabel && <span>· {row.draft.primaryTeacherLabel}</span>}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
                              {row.draft.parentMembers[0] && (
                                <span>
                                  Wali: {row.draft.parentMembers[0].fullName || '-'}{' '}
                                  ({row.draft.parentMembers[0].phoneWhatsapp || 'WA kosong'})
                                </span>
                              )}
                              {row.draft.parentMembers.length > 1 && (
                                <Badge variant="neutral">+{row.draft.parentMembers.length - 1} wali</Badge>
                              )}
                            </div>
                            {(row.parentResolution.mode === 'GROUP_WITH_BATCH_ROW' ||
                              row.parentResolution.mode === 'LINK_EXISTING_HOUSEHOLD') && (
                              <div className="mt-1 inline-flex items-center gap-1 rounded bg-[var(--primary-soft)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--primary)]">
                                <Users className="h-3 w-3" />
                                Sibling dari {row.parentResolution.siblingNames.join(', ') || row.parentResolution.householdLabel}
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="align-top">
                            <Badge variant={isSkipped ? 'outline' : meta.variant}>
                              {isSkipped ? 'Dilewati' : meta.label}
                            </Badge>
                            {row.aiCleaned && (
                              <div className="mt-1">
                                <Badge variant="primary">
                                  <Sparkles className="mr-1 h-2.5 w-2.5" />
                                  AI
                                </Badge>
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="max-w-md space-y-1.5 align-top text-xs">
                            {row.errors.map((err, i) => (
                              <div
                                key={`${err.code}-${i}`}
                                className="flex items-start gap-1.5 rounded bg-[var(--destructive)]/10 px-2 py-1 text-[var(--destructive)]"
                              >
                                <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                                <span>{err.message}</span>
                              </div>
                            ))}
                            {row.confirmations.map((c, i) => {
                              const checked = confirmed.includes(c.code);
                              return (
                                <label
                                  key={`${c.code}-${i}`}
                                  className={`flex cursor-pointer items-start gap-2 rounded border px-2 py-1.5 ${
                                    checked
                                      ? 'border-[var(--success)]/40 bg-[var(--success)]/10'
                                      : 'border-[var(--warning)]/40 bg-[var(--warning)]/10'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    className="mt-0.5"
                                    checked={checked}
                                    onChange={() => toggleRowConfirmation(row.rowNumber, c.code)}
                                  />
                                  <span>
                                    <strong className="font-semibold">
                                      {checked ? 'Dikonfirmasi:' : 'Konfirmasi:'}
                                    </strong>{' '}
                                    {c.message}
                                  </span>
                                </label>
                              );
                            })}
                            {row.changes.length > 0 && (
                              <div className="space-y-0.5 rounded bg-[var(--surface-muted)]/60 px-2 py-1">
                                {row.changes.map((diff, i) => (
                                  <div key={i} className="text-[11px]">
                                    <span className="font-medium">{diff.label}:</span>{' '}
                                    <span className="text-[var(--muted-foreground)] line-through">
                                      {diff.before ?? 'kosong'}
                                    </span>{' '}
                                    → <span className="font-semibold">{diff.after ?? 'kosong'}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                            {row.autoFixes.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {row.autoFixes.slice(0, 4).map((fix, i) => (
                                  <Badge key={i} variant="neutral" title={fix.reason} className="text-[10px]">
                                    {fix.source}: {fix.code.replace(/_/g, ' ').toLowerCase()}
                                  </Badge>
                                ))}
                                {row.autoFixes.length > 4 && (
                                  <Badge variant="outline" className="text-[10px]">
                                    +{row.autoFixes.length - 4} lagi
                                  </Badge>
                                )}
                              </div>
                            )}
                            {row.warnings.map((w, i) => (
                              <div key={i} className="flex items-start gap-1 text-[11px] text-[var(--muted-foreground)]">
                                <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-[var(--warning)]" />
                                <span>{w.message}</span>
                              </div>
                            ))}
                          </TableCell>
                          <TableCell className="align-top text-right">
                            <div className="flex flex-col items-end gap-1.5">
                              {row.status !== 'FILTERED_OUT' && (
                                <Button
                                  size="sm"
                                  variant={row.status === 'NEEDS_MANUAL_FIX' ? 'primary' : 'secondary'}
                                  onClick={() => setEditingRow(row)}
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                  Perbaiki
                                </Button>
                              )}
                              {row.status !== 'FILTERED_OUT' && row.status !== 'UNCHANGED' && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() =>
                                    setSkippedRows((prev) => ({
                                      ...prev,
                                      [row.rowNumber]: !prev[row.rowNumber],
                                    }))
                                  }
                                >
                                  {isSkipped ? 'Ikutkan' : 'Lewati'}
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Master-Detail Cards */}
              <div className="space-y-3 lg:hidden">
                {filteredRows.map((row) => {
                  const meta = getSyncRowStatusMeta(row.status);
                  const isSkipped = Boolean(skippedRows[row.rowNumber]);
                  const confirmed = confirmedByRow[row.rowNumber] ?? [];
                  return (
                    <Card key={row.rowNumber} className={isSkipped ? 'opacity-60' : ''}>
                      <CardContent className="space-y-2.5 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs font-mono text-[var(--muted-foreground)]">
                              Baris #{row.rowNumber} {row.draft.nis ? `· ${row.draft.nis}` : ''}
                            </div>
                            <div className="font-semibold">{row.draft.fullName || '(Tanpa Nama)'}</div>
                          </div>
                          <Badge variant={isSkipped ? 'outline' : meta.variant}>
                            {isSkipped ? 'Dilewati' : meta.label}
                          </Badge>
                        </div>
                        <div className="text-xs text-[var(--muted-foreground)]">
                          {row.draft.formalSchoolGrade ?? '-'} · {row.draft.bookLanguage ?? '-'} · Wali:{' '}
                          {row.draft.parentMembers[0]?.fullName ?? '-'} (
                          {row.draft.parentMembers[0]?.phoneWhatsapp ?? 'WA kosong'})
                        </div>
                        {row.errors.map((err, i) => (
                          <div key={i} className="rounded bg-[var(--destructive)]/10 p-2 text-xs text-[var(--destructive)]">
                            {err.message}
                          </div>
                        ))}
                        {row.confirmations.map((c, i) => (
                          <label key={i} className="flex min-h-[44px] items-center gap-2 rounded bg-[var(--warning)]/10 p-2 text-xs">
                            <input
                              type="checkbox"
                              checked={confirmed.includes(c.code)}
                              onChange={() => toggleRowConfirmation(row.rowNumber, c.code)}
                            />
                            <span>{c.message}</span>
                          </label>
                        ))}
                        <div className="flex gap-2 pt-1">
                          {row.status !== 'FILTERED_OUT' && (
                            <Button className="min-h-[44px] flex-1" variant="secondary" onClick={() => setEditingRow(row)}>
                              <Pencil className="h-4 w-4" />
                              Perbaiki
                            </Button>
                          )}
                          {row.status !== 'FILTERED_OUT' && row.status !== 'UNCHANGED' && (
                            <Button
                              className="min-h-[44px]"
                              variant="ghost"
                              onClick={() =>
                                setSkippedRows((prev) => ({
                                  ...prev,
                                  [row.rowNumber]: !prev[row.rowNumber],
                                }))
                              }
                            >
                              {isSkipped ? 'Ikutkan' : 'Lewati'}
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </>
          )}

          {/* Sticky Bottom Commit Bar */}
          <div className="sticky bottom-16 z-10 flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]/95 p-4 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:justify-between lg:bottom-4">
            <div className="text-xs leading-relaxed">
              <div className="font-semibold text-[var(--foreground)] tabular-nums">
                {commitStats.readyApply} baris siap diterapkan
              </div>
              <div className="text-[var(--muted-foreground)] tabular-nums">
                {commitStats.blockedError > 0 && `${commitStats.blockedError} perlu diperbaiki · `}
                {commitStats.blockedUnconfirmed > 0 && `${commitStats.blockedUnconfirmed} belum dikonfirmasi · `}
                {commitStats.skipped} dilewati (dapat disinkronkan belakangan)
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" className="min-h-[44px]" onClick={() => setStep(2)}>
                <ArrowLeft className="h-4 w-4" />
                Ubah Mapping
              </Button>
              <Button
                className="min-h-[44px]"
                disabled={commitMutation.isPending || commitStats.readyApply === 0}
                onClick={() => commitMutation.mutate()}
              >
                <CheckCircle2 className="h-4 w-4" />
                {commitMutation.isPending
                  ? 'Menyimpan...'
                  : `Terapkan Sinkronisasi (${commitStats.readyApply})`}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== STEP 4: HASIL ==================== */}
      {step === 4 && commitResult && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-[var(--success)]">
              <CheckCircle2 className="h-6 w-6" />
              <CardTitle>Sinkronisasi Selesai</CardTitle>
            </div>
            <CardDescription>
              Ringkasan transaksi untuk run ID <span className="font-mono">{commitResult.runId.slice(0, 8)}</span>.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-[var(--radius-sm)] border border-[var(--border)] p-3">
                <div className="text-2xl font-bold tabular-nums text-[var(--success)]">{commitResult.createdCount}</div>
                <div className="text-xs text-[var(--muted-foreground)]">Siswa Baru</div>
              </div>
              <div className="rounded-[var(--radius-sm)] border border-[var(--border)] p-3">
                <div className="text-2xl font-bold tabular-nums text-[var(--primary)]">{commitResult.updatedCount}</div>
                <div className="text-xs text-[var(--muted-foreground)]">Diperbarui</div>
              </div>
              <div className="rounded-[var(--radius-sm)] border border-[var(--border)] p-3">
                <div className="text-2xl font-bold tabular-nums">{commitResult.householdsCreatedCount}</div>
                <div className="text-xs text-[var(--muted-foreground)]">Keluarga Baru</div>
              </div>
              <div className="rounded-[var(--radius-sm)] border border-[var(--border)] p-3">
                <div className="text-2xl font-bold tabular-nums">{commitResult.siblingsLinkedCount}</div>
                <div className="text-xs text-[var(--muted-foreground)]">Sibling Digabung</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 text-xs text-[var(--muted-foreground)] tabular-nums">
              <span>Auto-Fix diterapkan: <strong>{commitResult.autoFixedCount}</strong></span>
              <span>Konfirmasi disetujui: <strong>{commitResult.warningsConfirmedCount}</strong></span>
              <span>Tidak berubah: <strong>{commitResult.unchangedCount}</strong></span>
              <span>Dilewati: <strong>{commitResult.skippedCount}</strong></span>
              <span>Gagal: <strong className={commitResult.failedCount > 0 ? 'text-[var(--destructive)]' : ''}>{commitResult.failedCount}</strong></span>
            </div>

            {commitResult.failedCount > 0 && (
              <div className="space-y-1.5 rounded-[var(--radius-sm)] border border-[var(--destructive)]/30 bg-[var(--destructive)]/10 p-3 text-xs text-[var(--destructive)]">
                <div className="font-semibold">Baris yang gagal disimpan:</div>
                {commitResult.results
                  .filter((r) => r.outcome === 'FAILED')
                  .map((r) => (
                    <div key={r.rowNumber}>
                      Baris #{r.rowNumber} ({r.studentName}): {r.errorMessage}
                    </div>
                  ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <Button asChild className="min-h-[44px]">
                <Link to="/students">Lihat Data Master Siswa</Link>
              </Button>
              <Button variant="secondary" className="min-h-[44px]" onClick={handleDownloadFollowUp}>
                <Download className="h-4 w-4" />
                Unduh Laporan CSV
              </Button>
              <Button
                variant="secondary"
                className="min-h-[44px]"
                onClick={() => {
                  setStep(1);
                  setCommitResult(null);
                  setPreviewData(null);
                }}
              >
                <RefreshCw className="h-4 w-4" />
                Sinkronisasi Lagi
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Inline Row Fix Dialog */}
      <SyncRowEditDialog
        open={Boolean(editingRow)}
        onOpenChange={(open) => {
          if (!open) setEditingRow(null);
        }}
        row={editingRow}
        grades={gradesQuery.data ?? []}
        teachers={teachersQuery.data?.data ?? []}
        existingParents={parentsQuery.data?.data ?? []}
        onSaveOverride={handleSaveRowOverride}
      />

      {/* Confirm Deactivate Missing Student Dialog */}
      <Dialog
        open={Boolean(missingDeactivateTarget)}
        onOpenChange={(open) => {
          if (!open) setMissingDeactivateTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tandai Siswa Tidak Aktif?</DialogTitle>
            <DialogDescription>
              Anda akan mengubah status{' '}
              <strong>{missingDeactivateTarget?.fullName}</strong>{' '}
              ({missingDeactivateTarget?.nis ?? 'Tanpa NIS'}) menjadi{' '}
              <strong>Tidak Aktif (INACTIVE)</strong>. Riwayat akademik dan data keluarga tetap tersimpan aman dan dapat diaktifkan kembali kapan saja.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setMissingDeactivateTarget(null)}>
              Batal
            </Button>
            <Button
              variant="destructive"
              disabled={deactivateMissingMutation.isPending || !missingDeactivateTarget}
              onClick={() => {
                if (missingDeactivateTarget) {
                  deactivateMissingMutation.mutate(missingDeactivateTarget.id);
                }
              }}
            >
              {deactivateMissingMutation.isPending ? 'Menyimpan...' : 'Ya, Tandai Tidak Aktif'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm All Modal */}
      <Dialog open={confirmAllOpen} onOpenChange={setConfirmAllOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Konfirmasi Semua Peringatan Aktif</DialogTitle>
            <DialogDescription>
              Dengan menyetujui, Anda mengonfirmasi bahwa jenis peringatan berikut sudah diperiksa dan aman untuk diterapkan:
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2 text-xs">
            {uniqueConfirmations.map((c) => (
              <div
                key={c.code}
                className="rounded-[var(--radius-sm)] border border-[var(--warning)]/40 bg-[var(--warning)]/10 p-2.5"
              >
                <div className="flex items-center justify-between font-semibold">
                  <span>{c.code}</span>
                  <Badge variant={c.severity === 'HIGH' ? 'destructive' : 'warning'}>
                    {c.count} baris
                  </Badge>
                </div>
                <div className="mt-1 text-[var(--muted-foreground)]">{c.sampleMessage}</div>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setConfirmAllOpen(false)}>
              Batal
            </Button>
            <Button onClick={handleConfirmAll}>Ya, Konfirmasi Semua</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Run History Modal */}
      <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Riwayat Sinkronisasi Cabang</DialogTitle>
            <DialogDescription>10 sinkronisasi terakhir yang dijalankan pada cabang ini.</DialogDescription>
          </DialogHeader>
          {recentRuns.length === 0 ? (
            <EmptyState
              title="Belum ada riwayat sinkronisasi"
              description="Riwayat akan muncul di sini setelah Anda menerapkan sinkronisasi pertama."
            />
          ) : (
            <div className="max-h-96 space-y-2 overflow-y-auto text-xs">
              {recentRuns.map((run) => (
                <div key={run.id} className="rounded-[var(--radius-sm)] border border-[var(--border)] p-3">
                  <div className="flex items-center justify-between font-semibold">
                    <span>{run.sourceLabel ?? run.sourceType}</span>
                    <Badge variant="outline">{run.sourceType}</Badge>
                  </div>
                  <div className="mt-1 text-[var(--muted-foreground)]">
                    Oleh: {run.executedByName ?? '-'} ·{' '}
                    {new Intl.DateTimeFormat('id-ID', {
                      timeZone: 'Asia/Jakarta',
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    }).format(new Date(run.createdAt))}{' '}
                    WIB
                    {run.usedAiAssist && ' · AI Assist'}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-2 tabular-nums">
                    <Badge variant="success">+{run.createdCount} baru</Badge>
                    <Badge variant="primary">{run.updatedCount} update</Badge>
                    <Badge variant="neutral">{run.unchangedCount} sama</Badge>
                    {run.skippedCount > 0 && <Badge variant="outline">{run.skippedCount} skip</Badge>}
                    {run.failedCount > 0 && <Badge variant="destructive">{run.failedCount} gagal</Badge>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
