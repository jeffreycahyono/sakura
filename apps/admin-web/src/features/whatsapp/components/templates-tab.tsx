import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Lock, Pencil, Plus, Send, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  WA_TEMPLATE_CATEGORIES,
  WA_TEMPLATE_LANGUAGES,
  renderWhatsappTemplate,
  type WaTemplateCategory,
  type WaTemplateLanguage,
  type WhatsappTemplateDto,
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
  Select,
  Skeleton,
  Textarea,
} from '@sakura/ui';
import { sakuraApi } from '../../../lib/api';
import { queryKeys } from '../../../lib/query-keys';
import { useAuth } from '../../auth/auth-context';
import { extractErrorMessage } from '../../organization/view-models';
import { RECOMMENDED_TEMPLATE_VARIABLES, getTemplateCategoryLabel } from '../view-models';
import { SendMessageDialog } from './send-message-dialog';

export function TemplatesTab() {
  const { effectiveUser } = useAuth();
  const queryClient = useQueryClient();
  const isGlobal = effectiveUser?.role === 'SUPER_ADMIN' || effectiveUser?.role === 'OWNER';

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<WhatsappTemplateDto | null>(null);
  const [sendOpen, setSendOpen] = useState(false);
  const [sendTemplateCode, setSendTemplateCode] = useState<string | undefined>(undefined);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<WaTemplateCategory>('CUSTOM');
  const [language, setLanguage] = useState<WaTemplateLanguage>('ID');
  const [body, setBody] = useState('');

  const templatesQuery = useQuery({
    queryKey: queryKeys.whatsapp.templates(),
    queryFn: () => sakuraApi.whatsapp.templates.list(),
  });

  const openCreate = () => {
    setEditing(null);
    setCode('');
    setName('');
    setCategory('CUSTOM');
    setLanguage('ID');
    setBody('Halo {{parent_name}},\n\n');
    setEditorOpen(true);
  };

  const openEdit = (tpl: WhatsappTemplateDto) => {
    setEditing(tpl);
    setCode(tpl.code);
    setName(tpl.name);
    setCategory(tpl.category);
    setLanguage(tpl.language);
    setBody(tpl.body);
    setEditorOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editing) {
        return sakuraApi.whatsapp.templates.update(editing.id, {
          name,
          category,
          language,
          body,
        });
      }
      return sakuraApi.whatsapp.templates.create({
        code,
        name,
        category,
        language,
        body,
        branchId: isGlobal ? null : effectiveUser?.branchId,
        isActive: true,
      });
    },
    onSuccess: () => {
      toast.success(editing ? 'Template diperbarui.' : 'Template baru ditambahkan.');
      setEditorOpen(false);
      void queryClient.invalidateQueries({ queryKey: queryKeys.whatsapp.all });
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => sakuraApi.whatsapp.templates.delete(id),
    onSuccess: () => {
      toast.success('Template dihapus.');
      void queryClient.invalidateQueries({ queryKey: queryKeys.whatsapp.all });
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const previewResult = renderWhatsappTemplate(body, {
    parent_name: 'Ibu Sari',
    student_names: 'Budi Santoso',
    branch_name: 'Sakamoto Center',
    branch_code: 'BDG-01',
    portal_url: 'https://parent.sakuracenter.id',
    phone_whatsapp: '+6281234567890',
    admin_phone: '+6281122334401',
    custom_note: 'Kelas hari Kamis dimulai pukul 15:00 WIB.',
  });

  if (templatesQuery.isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Skeleton className="h-44 w-full" />
        <Skeleton className="h-44 w-full" />
      </div>
    );
  }

  if (templatesQuery.isError) {
    return (
      <ErrorState
        message={extractErrorMessage(templatesQuery.error, 'Gagal memuat template pesan.')}
        onRetry={() => void templatesQuery.refetch()}
      />
    );
  }

  const templates = templatesQuery.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold">Template Pesan WhatsApp</h2>
          <p className="text-xs text-[var(--muted-foreground)]">
            Kelola pesan undangan login orang tua, pengumuman, dan template cepat untuk admin.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setSendTemplateCode('PARENT_PORTAL_INVITE');
              setSendOpen(true);
            }}
          >
            <Send className="h-4 w-4" />
            Kirim Pesan
          </Button>
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Template Baru
          </Button>
        </div>
      </div>

      {templates.length === 0 ? (
        <EmptyState
          title="Belum ada template"
          description="Buat template pertama Anda agar admin dapat mengirim pesan secara konsisten."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {templates.map((tpl) => {
            const canEdit = isGlobal || tpl.branchId !== null;
            return (
              <Card key={tpl.id} className="flex flex-col justify-between">
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-sm">{tpl.name}</CardTitle>
                      <CardDescription className="mt-0.5 font-mono text-[11px]">
                        {tpl.code}
                      </CardDescription>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      <Badge variant="outline">{tpl.language}</Badge>
                      <Badge variant={tpl.branchId ? 'primary' : 'neutral'}>
                        {tpl.branchCode ?? 'Global'}
                      </Badge>
                      <Badge variant="neutral">{getTemplateCategoryLabel(tpl.category)}</Badge>
                      {tpl.isSystem && (
                        <Badge variant="warning" className="gap-1">
                          <Lock className="h-2.5 w-2.5" />
                          Sistem
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="line-clamp-4 whitespace-pre-wrap rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/50 p-3 text-xs leading-relaxed text-[var(--muted-foreground)]">
                    {tpl.body}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1">
                      {tpl.variables.map((v) => (
                        <span
                          key={v}
                          className="rounded bg-[var(--surface-muted)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--muted-foreground)]"
                        >
                          {`{{${v}}}`}
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-1.5">
                      {tpl.category !== 'AUTH_OTP' && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setSendTemplateCode(tpl.code);
                            setSendOpen(true);
                          }}
                        >
                          <Send className="h-3.5 w-3.5" />
                          Pakai
                        </Button>
                      )}
                      {canEdit && (
                        <Button variant="ghost" size="sm" onClick={() => openEdit(tpl)}>
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                      )}
                      {canEdit && !tpl.isSystem && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-[var(--destructive)] hover:text-[var(--destructive)]"
                          disabled={deleteMutation.isPending}
                          onClick={() => deleteMutation.mutate(tpl.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Template Editor Dialog */}
      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Template WhatsApp' : 'Buat Template Baru'}</DialogTitle>
            <DialogDescription>
              Klik chip variabel untuk menyisipkan data otomatis ke dalam pesan.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="tpl-code">Kode Template</Label>
                <Input
                  id="tpl-code"
                  disabled={Boolean(editing)}
                  placeholder="CONTOH_PENGUMUMAN"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tpl-name">Nama Tampilan</Label>
                <Input
                  id="tpl-name"
                  placeholder="Pengumuman Libur Cabang"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tpl-cat">Kategori</Label>
                <Select
                  id="tpl-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as WaTemplateCategory)}
                >
                  {WA_TEMPLATE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {getTemplateCategoryLabel(c)}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tpl-lang">Bahasa</Label>
                <Select
                  id="tpl-lang"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as WaTemplateLanguage)}
                >
                  {WA_TEMPLATE_LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {l === 'ID' ? 'Bahasa Indonesia' : 'English'}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Sisipkan Variabel</Label>
              <div className="flex flex-wrap gap-1.5">
                {RECOMMENDED_TEMPLATE_VARIABLES.map((v) => (
                  <button
                    key={v.key}
                    type="button"
                    onClick={() => setBody((prev) => `${prev}{{${v.key}}}`)}
                    className="rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1 text-[11px] font-medium hover:bg-[var(--primary-soft)]"
                  >
                    + {v.label} ({`{{${v.key}}}`})
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tpl-body">Isi Pesan</Label>
              <Textarea
                id="tpl-body"
                rows={6}
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Live Preview (Contoh Data)</Label>
              <div className="whitespace-pre-wrap rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)]/60 p-3 text-xs leading-relaxed">
                {previewResult.rendered}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="secondary" onClick={() => setEditorOpen(false)}>
              Batal
            </Button>
            <Button
              disabled={
                !name.trim() || !body.trim() || (!editing && !code.trim()) || saveMutation.isPending
              }
              onClick={() => saveMutation.mutate()}
            >
              {saveMutation.isPending ? 'Menyimpan...' : 'Simpan Template'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <SendMessageDialog
        open={sendOpen}
        onOpenChange={setSendOpen}
        defaultTemplateCode={sendTemplateCode}
      />
    </div>
  );
}
