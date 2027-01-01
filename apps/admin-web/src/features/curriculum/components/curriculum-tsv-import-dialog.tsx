import { useRef, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  FileUp,
  Info,
  Loader2,
  Sheet,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import type { ImportCurriculumCatalogPreviewResponse } from '@sakura/shared';
import {
  Badge,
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
import { sakuraApi } from '../../../lib/api';
import { queryKeys } from '../../../lib/query-keys';
import { extractErrorMessage } from '../../organization/view-models';
import {
  getBookCategoryBadgeVariant,
  getBookCategoryLabel,
  getBookLanguageShortLabel,
} from '../view-models';

const DEFAULT_GSHEET_URL =
  'https://docs.google.com/spreadsheets/d/1fjflOIGDkk2XWIzLAI8bgoNsRfncFigOmTp8yvWunmc/edit?gid=1822351658#gid=1822351658';
const DEFAULT_SERVICE_ACCOUNT_EMAIL = 'sakura-sheets-sync@sakura-519210.iam.gserviceaccount.com';

export interface CurriculumTsvImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCommitted: () => Promise<void>;
}

export function CurriculumTsvImportDialog({
  open,
  onOpenChange,
  onCommitted,
}: CurriculumTsvImportDialogProps) {
  const booksFileRef = useRef<HTMLInputElement>(null);
  const topicsFileRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<'gsheet' | 'tsv'>('gsheet');
  const [sheetUrl, setSheetUrl] = useState(DEFAULT_GSHEET_URL);
  const [booksSheetName, setBooksSheetName] = useState('MASTER BUKU');
  const [topicsSheetName, setTopicsSheetName] = useState('MASTER MATERI');
  const [booksTsv, setBooksTsv] = useState('');
  const [topicsTsv, setTopicsTsv] = useState('');
  const [applyAutoFixes, setApplyAutoFixes] = useState(true);
  const [replaceExistingTopics, setReplaceExistingTopics] = useState(true);
  const [preview, setPreview] = useState<ImportCurriculumCatalogPreviewResponse | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const capabilitiesQuery = useQuery({
    queryKey: queryKeys.studentSync.capabilities,
    queryFn: () => sakuraApi.studentSync.capabilities(),
    enabled: open && mode === 'gsheet',
    staleTime: 60_000,
  });

  const serviceAccountEmail =
    capabilitiesQuery.data?.googleSheets.serviceAccountEmail ?? DEFAULT_SERVICE_ACCOUNT_EMAIL;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(serviceAccountEmail);
      setCopiedEmail(true);
      toast.success('Email Service Account disalin.');
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      toast.error('Gagal menyalin email. Silakan salin manual.');
    }
  };

  const previewMutation = useMutation({
    mutationFn: () =>
      mode === 'gsheet'
        ? sakuraApi.curriculum.previewSyncGoogleSheet({
            spreadsheetUrlOrId: sheetUrl,
            booksSheetName,
            topicsSheetName,
            applyAutoFixes,
            replaceExistingTopics,
          })
        : sakuraApi.curriculum.previewImportTsv({
            booksTsv,
            topicsTsv,
            applyAutoFixes,
            replaceExistingTopics,
          }),
    onSuccess: (data) => setPreview(data),
    onError: (err) => toast.error(extractErrorMessage(err, 'Gagal memproses pratinjau katalog.')),
  });

  const commitMutation = useMutation({
    mutationFn: () =>
      mode === 'gsheet'
        ? sakuraApi.curriculum.commitSyncGoogleSheet({
            spreadsheetUrlOrId: sheetUrl,
            booksSheetName,
            topicsSheetName,
            applyAutoFixes,
            replaceExistingTopics,
          })
        : sakuraApi.curriculum.commitImportTsv({
            booksTsv,
            topicsTsv,
            applyAutoFixes,
            replaceExistingTopics,
          }),
    onSuccess: async (res) => {
      const fixNote =
        res.autoFixesApplied > 0 ? ` (${res.autoFixesApplied} perbaikan otomatis diterapkan).` : '.';
      toast.success(
        `Sinkronisasi berhasil: ${res.booksCreated} buku baru, ${res.booksUpdated} diperbarui, ${res.topicsWritten} submateri ditulis${fixNote}`,
      );
      setPreview(null);
      await onCommitted();
      onOpenChange(false);
    },
    onError: (err) => toast.error(extractErrorMessage(err, 'Gagal menyimpan katalog kurikulum.')),
  });

  const handleLoadFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (v: string) => void,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setter(await file.text());
    setPreview(null);
    e.target.value = '';
  };

  const canPreview =
    mode === 'gsheet'
      ? Boolean(sheetUrl.trim() && booksSheetName.trim() && topicsSheetName.trim())
      : Boolean(booksTsv.trim());

  const canCommit = preview !== null && preview.errors.length === 0 && preview.totalBooks > 0;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setPreview(null);
        onOpenChange(next);
      }}
    >
      <DialogContent className="flex max-h-[92vh] max-w-4xl flex-col">
        <DialogHeader>
          <DialogTitle>Sinkronisasi &amp; Impor Katalog Kurikulum</DialogTitle>
          <DialogDescription>
            Tarik langsung dari Google Sheet (<strong>MASTER BUKU</strong> +{' '}
            <strong>MASTER MATERI</strong>) atau unggah dua file TSV. Sistem otomatis mendeteksi
            dan menjelaskan saran perbaikan data (serial tanggal Excel, typo judul/kategori, label
            bahasa).
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 space-y-4 overflow-y-auto pr-1">
          <Tabs
            value={mode}
            onValueChange={(v) => {
              setMode(v as 'gsheet' | 'tsv');
              setPreview(null);
            }}
          >
            <TabsList>
              <TabsTrigger value="gsheet" className="gap-1.5">
                <Sheet className="h-4 w-4" />
                Google Sheet (1-Klik)
              </TabsTrigger>
              <TabsTrigger value="tsv" className="gap-1.5">
                <FileUp className="h-4 w-4" />
                Dual TSV
              </TabsTrigger>
            </TabsList>

            <TabsContent value="gsheet" className="space-y-3 pt-3">
              <div className="flex items-start gap-2.5 rounded-[var(--radius-sm)] border border-[var(--primary)]/30 bg-[var(--primary-soft)]/50 p-3 text-xs text-[var(--foreground)]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                <div className="min-w-0 flex-1 space-y-1">
                  <div>
                    Bagikan (<strong>Share → Viewer</strong>) Google Sheet Anda ke akun Service
                    Account berikut agar sinkronisasi 1-klik dapat membaca tab{' '}
                    <strong>{booksSheetName}</strong> &amp; <strong>{topicsSheetName}</strong>:
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="break-all rounded bg-[var(--surface)] px-2 py-1 font-mono text-[11px] font-semibold text-[var(--foreground)] border border-[var(--border)]">
                      {serviceAccountEmail}
                    </code>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="h-7 gap-1 px-2 text-[11px]"
                      onClick={() => void handleCopyEmail()}
                    >
                      {copiedEmail ? (
                        <Check className="h-3 w-3 text-[var(--success)]" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {copiedEmail ? 'Disalin' : 'Salin'}
                    </Button>
                  </div>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="curr-gsheet-url">URL / ID Google Sheet</Label>
                <Input
                  id="curr-gsheet-url"
                  value={sheetUrl}
                  onChange={(e) => {
                    setSheetUrl(e.target.value);
                    setPreview(null);
                  }}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="curr-books-sheet">Nama Tab Buku</Label>
                  <Input
                    id="curr-books-sheet"
                    value={booksSheetName}
                    onChange={(e) => {
                      setBooksSheetName(e.target.value);
                      setPreview(null);
                    }}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="curr-topics-sheet">Nama Tab Materi</Label>
                  <Input
                    id="curr-topics-sheet"
                    value={topicsSheetName}
                    onChange={(e) => {
                      setTopicsSheetName(e.target.value);
                      setPreview(null);
                    }}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="tsv" className="space-y-3 pt-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="curr-books-tsv">TSV MASTER BUKU *</Label>
                  <input
                    ref={booksFileRef}
                    type="file"
                    accept=".tsv,.txt"
                    className="hidden"
                    onChange={(e) => void handleLoadFile(e, setBooksTsv)}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => booksFileRef.current?.click()}
                  >
                    <FileUp className="h-3.5 w-3.5" />
                    Pilih File
                  </Button>
                </div>
                <textarea
                  id="curr-books-tsv"
                  rows={4}
                  value={booksTsv}
                  onChange={(e) => {
                    setBooksTsv(e.target.value);
                    setPreview(null);
                  }}
                  placeholder="Tingkat	Bahasa	Urutan	Kode Buku	Nama / Kepanjangan Buku	Jenis Buku	Total Halaman	Keterangan"
                  className="w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] p-2.5 font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="curr-topics-tsv">TSV MASTER MATERI</Label>
                  <input
                    ref={topicsFileRef}
                    type="file"
                    accept=".tsv,.txt"
                    className="hidden"
                    onChange={(e) => void handleLoadFile(e, setTopicsTsv)}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => topicsFileRef.current?.click()}
                  >
                    <FileUp className="h-3.5 w-3.5" />
                    Pilih File
                  </Button>
                </div>
                <textarea
                  id="curr-topics-tsv"
                  rows={4}
                  value={topicsTsv}
                  onChange={(e) => {
                    setTopicsTsv(e.target.value);
                    setPreview(null);
                  }}
                  placeholder="Tingkat	Bahasa	Kode Buku	Urutan Materi	Judul Materi	Mulai	Selesai	Jenis	Catatan"
                  className="w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] p-2.5 font-mono text-xs"
                />
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/30 p-3 text-xs">
            <div className="flex items-center gap-2">
              <Switch
                checked={applyAutoFixes}
                onCheckedChange={(checked) => {
                  setApplyAutoFixes(checked);
                  setPreview(null);
                }}
                aria-label="Aktifkan saran perbaikan otomatis"
              />
              <span>
                <strong>Auto-fix aktif</strong> (tampilkan komentar perubahan untuk Admin)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={replaceExistingTopics}
                onCheckedChange={(checked) => {
                  setReplaceExistingTopics(checked);
                  setPreview(null);
                }}
                aria-label="Timpa daftar isi lama"
              />
              <span>Timpa daftar isi lama</span>
            </div>
          </div>

          <Button
            type="button"
            variant="soft"
            size="sm"
            disabled={!canPreview || previewMutation.isPending}
            onClick={() => void previewMutation.mutateAsync()}
          >
            {previewMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Pratinjau &amp; Periksa Data
          </Button>

          {preview && (
            <div className="space-y-3 rounded-[var(--radius-sm)] border border-[var(--border)] p-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Badge variant="success">{preview.createCount} baru</Badge>
                <Badge variant="primary">{preview.updateCount} perbarui</Badge>
                <Badge variant="neutral">{preview.totalTopics} submateri</Badge>
                {preview.autoFixes.length > 0 && (
                  <Badge variant="warning" className="gap-1">
                    <Sparkles className="h-3 w-3" />
                    {preview.autoFixes.length} auto-fix
                  </Badge>
                )}
                {preview.errors.length > 0 ? (
                  <Badge variant="destructive" className="gap-1">
                    <AlertTriangle className="h-3 w-3" />
                    {preview.errors.length} error
                  </Badge>
                ) : (
                  <Badge variant="success" className="gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    Siap disimpan
                  </Badge>
                )}
              </div>

              {preview.autoFixes.length > 0 && (
                <div className="space-y-1.5 rounded-[var(--radius-sm)] border border-[var(--warning)]/40 bg-[var(--warning)]/10 p-3 text-xs">
                  <div className="font-semibold">
                    Catatan Auto-Fix untuk Admin ({preview.autoFixes.length}) — perbaiki juga di
                    Google Sheet sumber bila perlu:
                  </div>
                  <div className="max-h-36 space-y-1 overflow-y-auto pr-1">
                    {preview.autoFixes.slice(0, 40).map((fix, idx) => (
                      <div key={`${fix.sheet}-${fix.rowNumber}-${fix.field}-${idx}`}>
                        <span className="font-mono font-semibold">
                          [{fix.sheet} B.{fix.rowNumber} · {fix.bookCode}]
                        </span>{' '}
                        &ldquo;{fix.originalValue}&rdquo; → &ldquo;{fix.fixedValue}&rdquo; —{' '}
                        {fix.reason}
                      </div>
                    ))}
                    {preview.autoFixes.length > 40 && (
                      <div className="text-[var(--muted-foreground)]">
                        ...dan {preview.autoFixes.length - 40} perbaikan otomatis lainnya.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {preview.errors.length > 0 && (
                <div className="max-h-36 space-y-1 overflow-y-auto rounded-[var(--radius-sm)] border border-[var(--destructive)]/40 bg-[var(--destructive)]/10 p-3 text-xs text-[var(--destructive)]">
                  {preview.errors.slice(0, 20).map((err, idx) => (
                    <div key={`${err.sheet}-${err.rowNumber}-${idx}`}>
                      [{err.sheet} B.{err.rowNumber}] {err.bookCode ? `(${err.bookCode}) ` : ''}
                      {err.message}
                    </div>
                  ))}
                </div>
              )}

              {preview.items.length > 0 && (
                <div className="max-h-52 overflow-auto rounded-[var(--radius-sm)] border border-[var(--border)]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Aksi</TableHead>
                        <TableHead>Tingkat</TableHead>
                        <TableHead>Bahasa</TableHead>
                        <TableHead>Kode</TableHead>
                        <TableHead>Judul</TableHead>
                        <TableHead>Kategori</TableHead>
                        <TableHead className="text-right">Bab</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {preview.items.slice(0, 100).map((item) => (
                        <TableRow
                          key={`${item.curriculumGradeCode}-${item.bookLanguage}-${item.bookCode}`}
                        >
                          <TableCell>
                            <Badge variant={item.action === 'CREATE' ? 'success' : 'primary'}>
                              {item.action === 'CREATE' ? 'BARU' : 'PERBARUI'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs">{item.curriculumGradeCode}</TableCell>
                          <TableCell className="text-xs">
                            {getBookLanguageShortLabel(item.bookLanguage)}
                          </TableCell>
                          <TableCell className="font-mono text-xs font-semibold">
                            {item.bookCode}
                          </TableCell>
                          <TableCell className="text-xs">{item.title}</TableCell>
                          <TableCell>
                            <Badge variant={getBookCategoryBadgeVariant(item.category)}>
                              {getBookCategoryLabel(item.category)}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right text-xs tabular-nums">
                            {item.topicsCount}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => onOpenChange(false)}
            disabled={commitMutation.isPending}
          >
            Batal
          </Button>
          <Button
            type="button"
            disabled={!canCommit || commitMutation.isPending}
            onClick={() => void commitMutation.mutateAsync()}
          >
            {commitMutation.isPending
              ? 'Menyimpan...'
              : canCommit
                ? `Simpan ${preview.totalBooks} Buku`
                : 'Simpan Sinkronisasi'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
