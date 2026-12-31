import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Send } from 'lucide-react';
import { toast } from 'sonner';
import { renderWhatsappTemplate } from '@sakura/shared';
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
  Select,
  Textarea,
} from '@sakura/ui';
import { sakuraApi } from '../../../lib/api';
import { queryKeys } from '../../../lib/query-keys';
import { useAuth } from '../../auth/auth-context';
import { extractErrorMessage } from '../../organization/view-models';

export interface SendMessageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultBranchId?: string | null;
  defaultParentMember?: {
    id: string;
    fullName: string;
    phoneWhatsapp: string;
    receiveWaNotifications: boolean;
    branchId: string;
    studentNames?: string;
  } | null;
  defaultPhone?: string;
  defaultMode?: 'TEMPLATE' | 'CUSTOM';
  defaultTemplateCode?: string;
  onSent?: () => void;
}

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `wa-${crypto.randomUUID()}`;
  }
  return `wa-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function SendMessageDialog({
  open,
  onOpenChange,
  defaultBranchId,
  defaultParentMember,
  defaultPhone = '',
  defaultMode = 'TEMPLATE',
  defaultTemplateCode,
  onSent,
}: SendMessageDialogProps) {
  const { effectiveUser } = useAuth();
  const queryClient = useQueryClient();

  const [mode, setMode] = useState<'TEMPLATE' | 'CUSTOM'>(defaultMode);
  const [branchId, setBranchId] = useState<string>('');
  const [phoneWhatsapp, setPhoneWhatsapp] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [customNote, setCustomNote] = useState('');
  const [customText, setCustomText] = useState('');
  const [forceSend, setForceSend] = useState(false);

  const isGlobal = effectiveUser?.role === 'SUPER_ADMIN' || effectiveUser?.role === 'OWNER';

  const branchesQuery = useQuery({
    queryKey: queryKeys.branches.list(),
    queryFn: () => sakuraApi.branches.list(),
    enabled: open && isGlobal,
  });

  const templatesQuery = useQuery({
    queryKey: queryKeys.whatsapp.templates({ activeOnly: true }),
    queryFn: () => sakuraApi.whatsapp.templates.list({ activeOnly: true }),
    enabled: open,
  });

  useEffect(() => {
    if (!open) return;
    setMode(defaultMode);
    setBranchId(
      defaultParentMember?.branchId ?? defaultBranchId ?? effectiveUser?.branchId ?? '',
    );
    setPhoneWhatsapp(defaultParentMember?.phoneWhatsapp ?? defaultPhone);
    setCustomNote('');
    setCustomText('');
    setForceSend(false);
  }, [open, defaultMode, defaultParentMember, defaultBranchId, defaultPhone, effectiveUser?.branchId]);

  const templates = useMemo(
    () => (templatesQuery.data ?? []).filter((t) => t.category !== 'AUTH_OTP'),
    [templatesQuery.data],
  );

  useEffect(() => {
    if (!open || templates.length === 0) return;
    if (defaultTemplateCode) {
      const match = templates.find((t) => t.code === defaultTemplateCode);
      if (match) {
        setSelectedTemplateId(match.id);
        return;
      }
    }
    if (!selectedTemplateId || !templates.some((t) => t.id === selectedTemplateId)) {
      setSelectedTemplateId(templates[0]!.id);
    }
  }, [open, templates, defaultTemplateCode, selectedTemplateId]);

  const activeTemplate = templates.find((t) => t.id === selectedTemplateId) ?? null;

  const previewQuery = useQuery({
    queryKey: [
      'whatsapp',
      'template-preview',
      selectedTemplateId,
      defaultParentMember?.id ?? phoneWhatsapp,
      branchId,
      customNote,
    ],
    queryFn: () =>
      sakuraApi.whatsapp.templates.preview(selectedTemplateId, {
        ...(defaultParentMember ? { parentMemberId: defaultParentMember.id } : {}),
        ...(branchId ? { branchId } : {}),
        variables: {
          ...(phoneWhatsapp ? { phone_whatsapp: phoneWhatsapp } : {}),
          ...(customNote.trim() ? { custom_note: customNote.trim() } : {}),
        },
      }),
    enabled: open && mode === 'TEMPLATE' && Boolean(selectedTemplateId),
  });

  const localFallbackPreview = useMemo(() => {
    if (!activeTemplate) return null;
    return renderWhatsappTemplate(activeTemplate.body, {
      ...(defaultParentMember
        ? {
            parent_name: defaultParentMember.fullName,
            phone_whatsapp: defaultParentMember.phoneWhatsapp,
            student_names: defaultParentMember.studentNames ?? 'Ananda',
          }
        : { phone_whatsapp: phoneWhatsapp }),
      ...(customNote.trim() ? { custom_note: customNote.trim() } : {}),
    });
  }, [activeTemplate, defaultParentMember, phoneWhatsapp, customNote]);

  const sendMutation = useMutation({
    mutationFn: () =>
      sakuraApi.whatsapp.messages.send({
        mode,
        ...(defaultParentMember
          ? { parentMemberId: defaultParentMember.id }
          : {
              phoneWhatsapp,
              ...(branchId ? { branchId } : {}),
            }),
        ...(mode === 'TEMPLATE'
          ? {
              templateId: selectedTemplateId,
              templateVariables: {
                ...(customNote.trim() ? { custom_note: customNote.trim() } : {}),
              },
            }
          : { customText }),
        forceSend,
        idempotencyKey: generateIdempotencyKey(),
      }),
    onSuccess: () => {
      toast.success('Pesan WhatsApp berhasil dikirim.');
      void queryClient.invalidateQueries({ queryKey: queryKeys.whatsapp.all });
      onSent?.();
      onOpenChange(false);
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const optedOut = defaultParentMember ? !defaultParentMember.receiveWaNotifications : false;
  const needsCustomNote = activeTemplate?.variables.includes('custom_note') ?? false;
  const previewText = previewQuery.data?.rendered ?? localFallbackPreview?.rendered ?? '';
  const missingVars =
    previewQuery.data?.missingVariables ?? localFallbackPreview?.missingVariables ?? [];

  const canSubmit =
    (defaultParentMember ? true : Boolean(phoneWhatsapp.trim())) &&
    (mode === 'TEMPLATE' ? Boolean(selectedTemplateId) : Boolean(customText.trim())) &&
    (!optedOut || forceSend) &&
    !sendMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Kirim Pesan WhatsApp</DialogTitle>
          <DialogDescription>
            {defaultParentMember
              ? `Penerima: ${defaultParentMember.fullName} (${defaultParentMember.phoneWhatsapp})`
              : 'Kirim pesan tertemplat atau kustom melalui sesi WhatsApp cabang.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {optedOut && (
            <div className="rounded-[var(--radius-sm)] border border-[var(--warning)]/40 bg-[var(--warning)]/10 p-3 text-xs">
              <div className="flex items-start gap-2 font-medium text-[var(--foreground)]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warning)]" />
                <div>
                  <p>{defaultParentMember?.fullName} menonaktifkan notifikasi WhatsApp.</p>
                  <label className="mt-2 flex cursor-pointer items-center gap-2 font-normal">
                    <input
                      type="checkbox"
                      checked={forceSend}
                      onChange={(e) => setForceSend(e.target.checked)}
                    />
                    <span>Tetap kirim pesan ini (khusus pemberitahuan penting / darurat)</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {!defaultParentMember && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="send-wa-phone">Nomor WhatsApp Tujuan</Label>
                <Input
                  id="send-wa-phone"
                  className="tabular-nums"
                  placeholder="081234567890"
                  value={phoneWhatsapp}
                  onChange={(e) => setPhoneWhatsapp(e.target.value)}
                />
              </div>
              {isGlobal && (
                <div className="space-y-1.5">
                  <Label htmlFor="send-wa-branch">Kirim dari Cabang</Label>
                  <Select
                    id="send-wa-branch"
                    value={branchId}
                    onChange={(e) => setBranchId(e.target.value)}
                  >
                    <option value="">Otomatis / Pilih cabang</option>
                    {(branchesQuery.data ?? []).map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.code} — {b.name}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
            </div>
          )}

          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant={mode === 'TEMPLATE' ? 'primary' : 'secondary'}
              onClick={() => setMode('TEMPLATE')}
            >
              Gunakan Template
            </Button>
            <Button
              type="button"
              size="sm"
              variant={mode === 'CUSTOM' ? 'primary' : 'secondary'}
              onClick={() => setMode('CUSTOM')}
            >
              Pesan Kustom
            </Button>
          </div>

          {mode === 'TEMPLATE' ? (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="send-wa-template">Pilih Template</Label>
                <Select
                  id="send-wa-template"
                  value={selectedTemplateId}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                >
                  {templates.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.name} ({tpl.language})
                    </option>
                  ))}
                </Select>
              </div>

              {needsCustomNote && (
                <div className="space-y-1.5">
                  <Label htmlFor="send-wa-custom-note">Isi Catatan / Pengumuman</Label>
                  <Textarea
                    id="send-wa-custom-note"
                    rows={3}
                    placeholder="Tulis isi pesan yang akan dimasukkan ke {{custom_note}}..."
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label>Pratinjau Pesan</Label>
                  {missingVars.length > 0 && (
                    <Badge variant="warning">Belum terisi: {missingVars.join(', ')}</Badge>
                  )}
                </div>
                <div className="whitespace-pre-wrap rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/60 p-3 text-xs leading-relaxed text-[var(--foreground)]">
                  {previewText || 'Pilih template untuk melihat pratinjau pesan.'}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label htmlFor="send-wa-custom-text">Isi Pesan</Label>
              <Textarea
                id="send-wa-custom-text"
                rows={5}
                placeholder="Tulis pesan WhatsApp Anda..."
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button disabled={!canSubmit} onClick={() => sendMutation.mutate()}>
            <Send className="h-4 w-4" />
            {sendMutation.isPending ? 'Mengirim...' : 'Kirim Pesan'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
