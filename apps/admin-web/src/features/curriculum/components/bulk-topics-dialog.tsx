import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Sparkles, Trash2 } from 'lucide-react';
import {
  BOOK_TOPIC_KINDS,
  deriveTopicEndPages,
  detectEhbTopicHeading,
  validateBookTopicsList,
  type BookTopicDto,
  type BookTopicKind,
  type CreateBookTopicInput,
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
  Select,
} from '@sakura/ui';
import { getBookTopicKindLabel } from '../view-models';

interface EditableTopicRow {
  localId: string;
  topicNumber: number;
  title: string;
  startPage: number;
  endPage: string;
  topicKind: BookTopicKind;
  notes: string;
}

export interface BulkTopicsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  topics: BookTopicDto[];
  totalPages: number | null;
  isSubmitting: boolean;
  onSave: (topics: CreateBookTopicInput[]) => Promise<void>;
}

export function BulkTopicsDialog({
  open,
  onOpenChange,
  topics,
  totalPages,
  isSubmitting,
  onSave,
}: BulkTopicsDialogProps) {
  const [rows, setRows] = useState<EditableTopicRow[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    setWarnings([]);
    setRows(
      topics.map((t) => ({
        localId: t.id,
        topicNumber: t.topicNumber,
        title: t.title,
        startPage: t.startPage,
        endPage: t.endPage !== null ? String(t.endPage) : '',
        topicKind: t.topicKind,
        notes: t.notes ?? '',
      })),
    );
  }, [open, topics]);

  const renumber = (list: EditableTopicRow[]) =>
    list.map((row, idx) => ({ ...row, topicNumber: idx + 1 }));

  const handleAddRow = () => {
    const last = rows[rows.length - 1];
    const nextStart = last ? (last.endPage ? Number(last.endPage) + 1 : last.startPage + 1) : 1;
    setRows((prev) =>
      renumber([
        ...prev,
        {
          localId: `new-${Date.now()}-${Math.random()}`,
          topicNumber: prev.length + 1,
          title: '',
          startPage: Number.isFinite(nextStart) && nextStart > 0 ? nextStart : 1,
          endPage: '',
          topicKind: 'MATERI',
          notes: '',
        },
      ]),
    );
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= rows.length) return;
    setRows((prev) => {
      const next = [...prev];
      const temp = next[index]!;
      next[index] = next[target]!;
      next[target] = temp;
      return renumber(next);
    });
  };

  const handleAutoEndPages = () => {
    const derived = deriveTopicEndPages(
      rows.map((r, i) => ({
        ...r,
        topicNumber: i + 1,
        startPage: Math.max(1, Number(r.startPage) || 1),
        endPage: r.endPage ? Number(r.endPage) : null,
      })),
      totalPages,
    );
    setRows(
      derived.map((d) => ({
        ...d,
        endPage: d.endPage !== null ? String(d.endPage) : '',
        topicKind:
          d.topicKind === 'MATERI' && detectEhbTopicHeading(d.title) ? 'EHB' : d.topicKind,
      })),
    );
    setWarnings([]);
    setErrorMsg(null);
  };

  const handleSave = async () => {
    setErrorMsg(null);
    const payload: CreateBookTopicInput[] = rows.map((r, idx) => ({
      topicNumber: idx + 1,
      title: r.title.trim(),
      startPage: Number(r.startPage),
      endPage: r.endPage.trim() ? Number(r.endPage) : null,
      topicKind: r.topicKind,
      isEhbSection: r.topicKind === 'EHB' || r.topicKind === 'TES',
      notes: r.notes.trim() || null,
    }));

    const emptyTitle = payload.find((t) => !t.title);
    if (emptyTitle) {
      setErrorMsg(`Judul submateri #${emptyTitle.topicNumber} tidak boleh kosong.`);
      return;
    }

    const validation = validateBookTopicsList(payload, totalPages);
    if (!validation.ok) {
      setErrorMsg(validation.message);
      return;
    }
    setWarnings(validation.warnings);
    await onSave(payload);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92vh] max-w-4xl flex-col">
        <DialogHeader>
          <DialogTitle>Editor Massal Daftar Isi</DialogTitle>
          <DialogDescription>
            Susun ulang urutan submateri, atur jenis (Materi / EHB / Review / Tes), lalu gunakan{' '}
            <strong>Auto-hitung Halaman Akhir</strong>.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
          <Button type="button" variant="secondary" size="sm" onClick={handleAddRow}>
            <Plus className="h-4 w-4" />
            Tambah Baris
          </Button>
          <Button
            type="button"
            variant="soft"
            size="sm"
            onClick={handleAutoEndPages}
            disabled={rows.length === 0}
          >
            <Sparkles className="h-4 w-4" />
            Auto-hitung Halaman Akhir
          </Button>
        </div>

        {errorMsg && (
          <div className="rounded-[var(--radius-sm)] border border-[var(--destructive)]/40 bg-[var(--destructive)]/10 px-3 py-2 text-xs text-[var(--destructive)]">
            {errorMsg}
          </div>
        )}
        {warnings.length > 0 && (
          <div className="rounded-[var(--radius-sm)] border border-[var(--warning)]/40 bg-[var(--warning)]/10 px-3 py-2 text-xs">
            {warnings.map((w) => (
              <div key={w}>{w}</div>
            ))}
          </div>
        )}

        <div className="flex-1 space-y-2 overflow-y-auto pr-1">
          {rows.length === 0 ? (
            <div className="rounded-[var(--radius-sm)] border border-dashed border-[var(--border)] p-8 text-center text-sm text-[var(--muted-foreground)]">
              Belum ada baris submateri. Klik &ldquo;Tambah Baris&rdquo; untuk memulai.
            </div>
          ) : (
            rows.map((row, idx) => (
              <div
                key={row.localId}
                className="grid grid-cols-1 gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] p-3 md:grid-cols-[40px_1fr_76px_76px_112px_1fr_92px] md:items-center"
              >
                <div className="text-xs font-semibold tabular-nums text-[var(--muted-foreground)]">
                  #{idx + 1}
                </div>
                <Input
                  value={row.title}
                  onChange={(e) => {
                    const val = e.target.value;
                    setRows((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, title: val } : item)),
                    );
                  }}
                  placeholder="Judul submateri *"
                  aria-label={`Judul baris ${idx + 1}`}
                />
                <Input
                  type="number"
                  min={1}
                  className="tabular-nums"
                  value={row.startPage}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setRows((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, startPage: val } : item)),
                    );
                  }}
                  aria-label={`Halaman awal baris ${idx + 1}`}
                />
                <Input
                  type="number"
                  min={1}
                  className="tabular-nums"
                  placeholder="Akhir"
                  value={row.endPage}
                  onChange={(e) => {
                    const val = e.target.value;
                    setRows((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, endPage: val } : item)),
                    );
                  }}
                  aria-label={`Halaman akhir baris ${idx + 1}`}
                />
                <Select
                  value={row.topicKind}
                  onChange={(e) => {
                    const val = e.target.value as BookTopicKind;
                    setRows((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, topicKind: val } : item)),
                    );
                  }}
                  aria-label={`Jenis baris ${idx + 1}`}
                >
                  {BOOK_TOPIC_KINDS.map((k) => (
                    <option key={k} value={k}>
                      {getBookTopicKindLabel(k)}
                    </option>
                  ))}
                </Select>
                <Input
                  value={row.notes}
                  onChange={(e) => {
                    const val = e.target.value;
                    setRows((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, notes: val } : item)),
                    );
                  }}
                  placeholder="Catatan"
                  aria-label={`Catatan baris ${idx + 1}`}
                />
                <div className="flex items-center justify-end gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    aria-label="Geser ke atas"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    disabled={idx === rows.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    aria-label="Geser ke bawah"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-[var(--destructive)]"
                    onClick={() => setRows((prev) => renumber(prev.filter((_, i) => i !== idx)))}
                    aria-label="Hapus baris"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))
          )}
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
          <Button type="button" onClick={() => void handleSave()} disabled={isSubmitting}>
            {isSubmitting ? 'Menyimpan...' : `Simpan Daftar Isi (${rows.length})`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
