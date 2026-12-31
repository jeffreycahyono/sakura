import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  ExternalLink,
  Eye,
  FileText,
  Lock,
  MessageSquarePlus,
  Search,
  Send,
  UserPlus,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  renderWhatsappTemplate,
  type CreateParentInput,
  type WaConversationFilter,
} from '@sakura/shared';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Input,
  Select,
  Skeleton,
  Textarea,
  cn,
} from '@sakura/ui';
import { sakuraApi } from '../../../lib/api';
import { queryKeys } from '../../../lib/query-keys';
import { useAuth } from '../../auth/auth-context';
import { extractErrorMessage, formatWhatsappDisplay } from '../../organization/view-models';
import { useRealtime } from '../../realtime/realtime-context';
import { ParentFormDialog } from '../../students/components/parent-form-dialog';
import {
  formatWibDateTime,
  formatWibTime,
  getConversationDisplayName,
  getDeliveryStatusMeta,
} from '../view-models';
import { SendMessageDialog } from './send-message-dialog';

const FILTER_OPTIONS: Array<{ value: WaConversationFilter; label: string }> = [
  { value: 'ALL', label: 'Semua' },
  { value: 'REGISTERED_PARENT', label: 'Orang Tua Terdaftar' },
  { value: 'UNKNOWN', label: 'Belum Terdaftar' },
  { value: 'UNREAD', label: 'Belum Dibaca' },
];

export function InboxTab() {
  const { effectiveUser } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const { presenceByConversation, joinConversation, leaveConversation } = useRealtime();

  const isGlobal = effectiveUser?.role === 'SUPER_ADMIN' || effectiveUser?.role === 'OWNER';

  const [filter, setFilter] = useState<WaConversationFilter>('ALL');
  const [branchFilter, setBranchFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(
    searchParams.get('conversationId'),
  );
  const [replyText, setReplyText] = useState('');
  const [newMessageOpen, setNewMessageOpen] = useState(false);
  const [registerParentOpen, setRegisterParentOpen] = useState(false);
  const [showTemplatePicker, setShowTemplatePicker] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const paramId = searchParams.get('conversationId');
    if (paramId && paramId !== selectedId) {
      setSelectedId(paramId);
    }
  }, [searchParams, selectedId]);

  const branchesQuery = useQuery({
    queryKey: queryKeys.branches.list(),
    queryFn: () => sakuraApi.branches.list(),
    enabled: isGlobal || registerParentOpen,
  });

  const listQueryParams = useMemo(
    () => ({
      page: 1,
      pageSize: 50,
      filter,
      ...(isGlobal && branchFilter ? { branchId: branchFilter } : {}),
      ...(search.trim() ? { search: search.trim() } : {}),
    }),
    [filter, isGlobal, branchFilter, search],
  );

  const conversationsQuery = useQuery({
    queryKey: queryKeys.whatsapp.conversations(listQueryParams),
    queryFn: () => sakuraApi.whatsapp.conversations.list(listQueryParams),
  });

  const detailQuery = useQuery({
    queryKey: queryKeys.whatsapp.conversationDetail(selectedId ?? ''),
    queryFn: () => sakuraApi.whatsapp.conversations.get(selectedId!),
    enabled: Boolean(selectedId),
  });

  const messagesQuery = useQuery({
    queryKey: queryKeys.whatsapp.messages(selectedId ?? ''),
    queryFn: () => sakuraApi.whatsapp.conversations.listMessages(selectedId!, { page: 1, pageSize: 100 }),
    enabled: Boolean(selectedId),
  });

  const templatesQuery = useQuery({
    queryKey: queryKeys.whatsapp.templates({ activeOnly: true }),
    queryFn: () => sakuraApi.whatsapp.templates.list({ activeOnly: true }),
    enabled: showTemplatePicker,
  });

  // Join/leave Socket.IO presence room for active conversation
  const activeBranchId = detailQuery.data?.branchId;
  useEffect(() => {
    if (!selectedId || !activeBranchId) return;
    joinConversation(selectedId, activeBranchId);
    return () => leaveConversation(selectedId);
  }, [selectedId, activeBranchId, joinConversation, leaveConversation]);

  // Reset unread count when opening a conversation with unread messages
  const markReadMutation = useMutation({
    mutationFn: (conversationId: string) => sakuraApi.whatsapp.conversations.markRead(conversationId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['whatsapp', 'conversations'] });
    },
  });

  useEffect(() => {
    if (detailQuery.data && detailQuery.data.unreadCount > 0) {
      markReadMutation.mutate(detailQuery.data.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detailQuery.data?.id]);

  // Auto-scroll to bottom on message changes
  useEffect(() => {
    if (messagesEndRef.current && typeof messagesEndRef.current.scrollIntoView === 'function') {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messagesQuery.data?.data.length]);

  const sendReplyMutation = useMutation({
    mutationFn: () =>
      sakuraApi.whatsapp.messages.send({
        conversationId: selectedId!,
        mode: 'CUSTOM',
        customText: replyText.trim(),
        idempotencyKey: `reply-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      }),
    onSuccess: () => {
      setReplyText('');
      void queryClient.invalidateQueries({ queryKey: queryKeys.whatsapp.messages(selectedId!) });
      void queryClient.invalidateQueries({ queryKey: ['whatsapp', 'conversations'] });
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const registerParentMutation = useMutation({
    mutationFn: async (values: CreateParentInput) => {
      const created = await sakuraApi.parents.create(values);
      if (selectedId) {
        await sakuraApi.whatsapp.conversations.relinkParent(selectedId, {
          parentId: created.id,
          userId: created.members[0]?.userId,
        });
      }
      return created;
    },
    onSuccess: () => {
      toast.success('Keluarga terdaftar & percakapan berhasil ditautkan!');
      setRegisterParentOpen(false);
      void queryClient.invalidateQueries({ queryKey: queryKeys.whatsapp.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.parents.all });
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const handleSelectConversation = (id: string) => {
    setSelectedId(id);
    setShowTemplatePicker(false);
    const next = new URLSearchParams(searchParams);
    next.set('conversationId', id);
    setSearchParams(next, { replace: true });
  };

  const handleInsertTemplate = (body: string) => {
    const conv = detailQuery.data;
    const { rendered } = renderWhatsappTemplate(body, {
      parent_name: conv?.matchedUserName ?? conv?.contactPushName ?? 'Orang Tua',
      phone_whatsapp: conv?.contactPhone ?? '',
      branch_name: conv?.branchName ?? '',
      branch_code: conv?.branchCode ?? '',
      student_names:
        conv && conv.children.length > 0
          ? conv.children.map((c) => c.fullName).join(', ')
          : 'Ananda',
    });
    setReplyText(rendered);
    setShowTemplatePicker(false);
  };

  const conversations = conversationsQuery.data?.data ?? [];
  const activeConv = detailQuery.data ?? null;
  const messages = messagesQuery.data?.data ?? [];
  const otherViewers = (selectedId ? presenceByConversation[selectedId] ?? [] : []).filter(
    (v) => v.userId !== effectiveUser?.id,
  );

  return (
    <div className="space-y-4">
      <div className="grid min-h-[600px] grid-cols-1 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] lg:grid-cols-[360px_1fr]">
        {/* Left Pane — Conversation List */}
        <div
          className={cn(
            'flex flex-col border-r border-[var(--border)]',
            selectedId ? 'hidden lg:flex' : 'flex',
          )}
        >
          <div className="space-y-3 border-b border-[var(--border)] p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-semibold">Kotak Masuk</div>
              <Button size="sm" onClick={() => setNewMessageOpen(true)}>
                <MessageSquarePlus className="h-4 w-4" />
                Pesan Baru
              </Button>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
              <Input
                aria-label="Cari percakapan WhatsApp"
                className="pl-9"
                placeholder="Cari nama, nomor, atau pesan..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {isGlobal && (
              <Select
                aria-label="Filter cabang kotak masuk"
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
              >
                <option value="">Semua Cabang</option>
                {(branchesQuery.data ?? []).map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.code} — {b.name}
                  </option>
                ))}
              </Select>
            )}

            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter status kontak">
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setFilter(opt.value)}
                  className={cn(
                    'min-h-[32px] rounded-full border px-2.5 text-[11px] font-medium transition-colors',
                    filter === opt.value
                      ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {conversationsQuery.isLoading ? (
              <div className="space-y-2 p-3" aria-label="Memuat percakapan">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : conversationsQuery.isError ? (
              <div className="p-3">
                <ErrorState
                  message={extractErrorMessage(conversationsQuery.error, 'Gagal memuat percakapan.')}
                  onRetry={() => void conversationsQuery.refetch()}
                />
              </div>
            ) : conversations.length === 0 ? (
              <div className="p-4">
                <EmptyState
                  title="Belum ada percakapan"
                  description="Pesan masuk maupun keluar dari WhatsApp cabang akan tampil di sini."
                />
              </div>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {conversations.map((conv) => {
                  const isActive = conv.id === selectedId;
                  return (
                    <button
                      key={conv.id}
                      type="button"
                      onClick={() => handleSelectConversation(conv.id)}
                      className={cn(
                        'w-full px-3.5 py-3 text-left transition-colors hover:bg-[var(--surface-muted)]/70',
                        isActive && 'bg-[var(--primary-soft)]/50',
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-sm font-semibold text-[var(--foreground)]">
                              {getConversationDisplayName(conv)}
                            </span>
                            {conv.unreadCount > 0 && (
                              <span className="flex min-h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full bg-[var(--primary)] px-1 text-[10px] font-bold text-white tabular-nums">
                                {conv.unreadCount}
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-1">
                            <Badge variant={conv.isRegisteredParent ? 'success' : 'warning'}>
                              {conv.isRegisteredParent ? 'Orang Tua' : 'Belum Terdaftar'}
                            </Badge>
                            <Badge variant="outline">{conv.branchCode}</Badge>
                          </div>
                        </div>
                        <span className="shrink-0 text-[10px] tabular-nums text-[var(--muted-foreground)]">
                          {formatWibTime(conv.lastMessageAt)}
                        </span>
                      </div>
                      {conv.lastMessagePreview && (
                        <p className="mt-1.5 truncate text-xs text-[var(--muted-foreground)]">
                          {conv.lastMessageDirection === 'OUTBOUND' ? 'Anda: ' : ''}
                          {conv.lastMessagePreview}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Pane — Active Thread */}
        <div className={cn('flex flex-col', !selectedId ? 'hidden lg:flex' : 'flex')}>
          {!selectedId ? (
            <div className="flex flex-1 items-center justify-center p-6">
              <EmptyState
                title="Pilih percakapan"
                description="Pilih chat dari daftar di sebelah kiri atau klik Pesan Baru untuk memulai komunikasi."
              />
            </div>
          ) : detailQuery.isLoading ? (
            <div className="space-y-3 p-4">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-64 w-full" />
            </div>
          ) : detailQuery.isError || !activeConv ? (
            <div className="p-4">
              <ErrorState
                message={extractErrorMessage(detailQuery.error, 'Percakapan tidak ditemukan.')}
                onRetry={() => void detailQuery.refetch()}
              />
            </div>
          ) : (
            <>
              {/* Thread Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="min-h-[40px] min-w-[40px] lg:hidden"
                    aria-label="Kembali ke daftar chat"
                    onClick={() => {
                      setSelectedId(null);
                      const next = new URLSearchParams(searchParams);
                      next.delete('conversationId');
                      setSearchParams(next, { replace: true });
                    }}
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </Button>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-sm font-semibold">
                        {getConversationDisplayName(activeConv)}
                      </span>
                      <Badge variant={activeConv.isRegisteredParent ? 'success' : 'warning'}>
                        {activeConv.isRegisteredParent ? 'Orang Tua Terdaftar' : 'Belum Terdaftar'}
                      </Badge>
                      <Badge variant="outline">{activeConv.branchCode}</Badge>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[var(--muted-foreground)] tabular-nums">
                      <span>
                        {activeConv.contactPhone
                          ? formatWhatsappDisplay(activeConv.contactPhone)
                          : activeConv.remoteJid}
                      </span>
                      {activeConv.children.length > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {activeConv.children.map((c) => c.fullName).join(', ')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {otherViewers.length > 0 && (
                    <Badge variant="primary" className="gap-1">
                      <Eye className="h-3 w-3" />
                      Dilihat oleh {otherViewers.map((v) => v.fullName).join(', ')}
                    </Badge>
                  )}
                  {activeConv.isRegisteredParent && activeConv.matchedParentId ? (
                    <Button variant="secondary" size="sm" asChild>
                      <Link to={`/parents/${activeConv.matchedParentId}`}>
                        <ExternalLink className="h-3.5 w-3.5" />
                        Profil Keluarga
                      </Link>
                    </Button>
                  ) : (
                    <Button size="sm" onClick={() => setRegisterParentOpen(true)}>
                      <UserPlus className="h-3.5 w-3.5" />
                      Daftarkan Orang Tua
                    </Button>
                  )}
                </div>
              </div>

              {/* Messages Stream */}
              <div className="flex-1 space-y-3 overflow-y-auto bg-[var(--surface-muted)]/35 p-4">
                {messagesQuery.isLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-12 w-2/3" />
                    <Skeleton className="ml-auto h-12 w-2/3" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="py-10 text-center text-xs text-[var(--muted-foreground)]">
                    Belum ada pesan dalam percakapan ini.
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isOut = msg.direction === 'OUTBOUND';
                    const isOtp = msg.messageKind === 'OTP';
                    const delivery = getDeliveryStatusMeta(msg.deliveryStatus);

                    return (
                      <div
                        key={msg.id}
                        className={cn('flex', isOut ? 'justify-end' : 'justify-start')}
                      >
                        <div
                          className={cn(
                            'max-w-[82%] rounded-[var(--radius-md)] border px-3.5 py-2.5 text-sm shadow-sm sm:max-w-[70%]',
                            isOtp
                              ? 'border-[var(--border)] bg-[var(--surface-muted)] text-[var(--muted-foreground)]'
                              : isOut
                                ? 'border-[var(--primary)]/20 bg-[var(--primary-soft)] text-[var(--foreground)]'
                                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)]',
                          )}
                        >
                          {isOtp && (
                            <div className="mb-1 flex items-center gap-1 text-[11px] font-semibold">
                              <Lock className="h-3 w-3" />
                              Pesan OTP (Disensor demi keamanan)
                            </div>
                          )}
                          <div className="whitespace-pre-wrap break-words leading-relaxed">
                            {msg.body}
                          </div>
                          <div className="mt-1.5 flex items-center justify-end gap-1.5 text-[10px] tabular-nums text-[var(--muted-foreground)]">
                            {msg.sentByUserName && <span>{msg.sentByUserName} ·</span>}
                            <span>{formatWibDateTime(msg.sentAt)}</span>
                            {isOut && (
                              <span
                                title={delivery.label}
                                className={cn(
                                  'font-bold',
                                  delivery.isError && 'text-[var(--destructive)]',
                                  delivery.isRead && 'text-[var(--primary)]',
                                )}
                              >
                                {delivery.tick}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Template Picker Popover */}
              {showTemplatePicker && (
                <div className="max-h-48 overflow-y-auto border-t border-[var(--border)] bg-[var(--surface-muted)]/60 p-3">
                  <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                    <span>Pilih Template untuk Disisipkan</span>
                    <button
                      type="button"
                      className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                      onClick={() => setShowTemplatePicker(false)}
                    >
                      Tutup
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {(templatesQuery.data ?? [])
                      .filter((t) => t.category !== 'AUTH_OTP')
                      .map((tpl) => (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => handleInsertTemplate(tpl.body)}
                          className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-left text-xs hover:bg-[var(--primary-soft)]/40"
                        >
                          <div className="font-semibold">{tpl.name}</div>
                          <div className="truncate text-[var(--muted-foreground)]">{tpl.body}</div>
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {/* Composer */}
              <div className="flex items-end gap-2 border-t border-[var(--border)] bg-[var(--surface)] p-3">
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  className="min-h-[44px] min-w-[44px] shrink-0"
                  aria-label="Sisipkan template"
                  title="Sisipkan template"
                  onClick={() => setShowTemplatePicker((v) => !v)}
                >
                  <FileText className="h-4 w-4" />
                </Button>
                <Textarea
                  rows={2}
                  className="min-h-[44px] flex-1 resize-none"
                  placeholder="Tulis balasan WhatsApp... (Ctrl/Cmd+Enter untuk kirim)"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && replyText.trim()) {
                      e.preventDefault();
                      sendReplyMutation.mutate();
                    }
                  }}
                />
                <Button
                  className="min-h-[44px] shrink-0"
                  disabled={!replyText.trim() || sendReplyMutation.isPending}
                  onClick={() => sendReplyMutation.mutate()}
                >
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">Kirim</span>
                </Button>
              </div>
            </>
          )}
        </div>
      </div>

      <SendMessageDialog
        open={newMessageOpen}
        onOpenChange={setNewMessageOpen}
        defaultBranchId={branchFilter || effectiveUser?.branchId}
      />

      {activeConv && !activeConv.isRegisteredParent && (
        <ParentFormDialog
          open={registerParentOpen}
          onOpenChange={setRegisterParentOpen}
          editingParent={null}
          branches={branchesQuery.data ?? []}
          lockedBranchId={activeConv.branchId}
          defaultFullName={activeConv.contactPushName ?? ''}
          defaultPhoneWhatsapp={activeConv.contactPhone ?? ''}
          isSubmitting={registerParentMutation.isPending}
          onCreate={async (values) => {
            await registerParentMutation.mutateAsync(values);
          }}
          onUpdateHousehold={async () => undefined}
        />
      )}
    </div>
  );
}
