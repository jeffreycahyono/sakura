import { z } from 'zod';
import {
  STAFF_NOTIFICATION_TYPES,
  USER_ROLES,
  WA_CONVERSATION_FILTERS,
  WA_CONVERSATION_STATUSES,
  WA_DELIVERY_STATUSES,
  WA_MESSAGE_DIRECTIONS,
  WA_MESSAGE_KINDS,
  WA_SESSION_STATUSES,
  WA_TEMPLATE_CATEGORIES,
  WA_TEMPLATE_LANGUAGES,
} from '../enums.js';
import { normalizeWhatsappPhone } from '../domain/organization.js';
import { normalizeTemplateCode } from '../domain/whatsapp.js';
import { paginatedResponseSchema, paginationQuerySchema } from './common.js';

const e164PhoneRegex = /^\+[1-9]\d{7,15}$/;

const normalizedWhatsappSchema = z.preprocess(
  (val) => (typeof val === 'string' ? (normalizeWhatsappPhone(val) ?? val) : val),
  z
    .string()
    .max(30)
    .regex(
      e164PhoneRegex,
      'Format nomor WhatsApp tidak valid (contoh: 081234567890 atau +6281234567890).',
    ),
);

const booleanQueryParam = z.preprocess((val) => {
  if (val === undefined || val === '') return undefined;
  if (typeof val === 'boolean') return val;
  if (val === 'true' || val === '1') return true;
  if (val === 'false' || val === '0') return false;
  return val;
}, z.boolean().optional());

const sessionNameSchema = z
  .string()
  .trim()
  .min(3, 'Nama sesi minimal 3 karakter.')
  .max(64, 'Nama sesi maksimal 64 karakter.')
  .regex(
    /^[a-z0-9][a-z0-9_-]*$/,
    'Nama sesi hanya boleh huruf kecil, angka, tanda hubung (-), atau garis bawah (_).',
  );

const templateCodeSchema = z.preprocess(
  (val) => (typeof val === 'string' ? normalizeTemplateCode(val) : val),
  z
    .string()
    .min(2, 'Kode template minimal 2 karakter.')
    .max(64, 'Kode template maksimal 64 karakter.')
    .regex(
      /^[A-Z0-9_]+$/,
      'Kode template hanya boleh huruf kapital, angka, dan garis bawah (_).',
    ),
);

// === Sessions ===

export const whatsappSessionDtoSchema = z.object({
  id: z.string().uuid().nullable(),
  branchId: z.string().uuid(),
  branchCode: z.string(),
  branchName: z.string(),
  sessionName: z.string(),
  engine: z.string(),
  status: z.enum(WA_SESSION_STATUSES),
  connectedPhone: z.string().nullable(),
  connectedPushName: z.string().nullable(),
  webhookConfigured: z.boolean(),
  lastConnectedAt: z.string().nullable(),
  lastDisconnectedAt: z.string().nullable(),
  lastError: z.string().nullable(),
  updatedAt: z.string().nullable(),
});
export type WhatsappSessionDto = z.infer<typeof whatsappSessionDtoSchema>;

export const listWhatsappSessionsResponseSchema = z.object({
  wahaConfigured: z.boolean(),
  wahaReachable: z.boolean(),
  wahaBaseUrl: z.string().nullable(),
  webhookPublicUrlConfigured: z.boolean(),
  webhookSecretConfigured: z.boolean(),
  sessions: z.array(whatsappSessionDtoSchema),
});
export type ListWhatsappSessionsResponse = z.infer<typeof listWhatsappSessionsResponseSchema>;

export const initWhatsappSessionSchema = z.object({
  sessionName: sessionNameSchema.optional(),
  engine: z.string().trim().min(2).max(20).optional(),
});
export type InitWhatsappSessionInput = z.infer<typeof initWhatsappSessionSchema>;

export const whatsappQrResponseSchema = z.object({
  branchId: z.string().uuid(),
  sessionName: z.string(),
  status: z.enum(WA_SESSION_STATUSES),
  qrDataUrl: z.string().nullable(),
  rawValue: z.string().nullable(),
  fetchedAt: z.string(),
});
export type WhatsappQrResponse = z.infer<typeof whatsappQrResponseSchema>;

export const requestPairingCodeSchema = z.object({
  phoneWhatsapp: normalizedWhatsappSchema,
});
export type RequestPairingCodeInput = z.infer<typeof requestPairingCodeSchema>;

export const pairingCodeResponseSchema = z.object({
  branchId: z.string().uuid(),
  sessionName: z.string(),
  phoneWhatsapp: z.string(),
  code: z.string(),
});
export type PairingCodeResponse = z.infer<typeof pairingCodeResponseSchema>;

export const testOtpMessageSchema = z.object({
  phoneWhatsapp: normalizedWhatsappSchema,
  message: z.string().trim().max(500).optional(),
});
export type TestOtpMessageInput = z.infer<typeof testOtpMessageSchema>;

export const syncWahaMessagesResponseSchema = z.object({
  branchId: z.string().uuid(),
  sessionName: z.string(),
  status: z.enum(WA_SESSION_STATUSES),
  chatsScanned: z.number().int().min(0),
  messagesImported: z.number().int().min(0),
});
export type SyncWahaMessagesResponse = z.infer<typeof syncWahaMessagesResponseSchema>;

export const whatsappReadinessCheckSchema = z.object({
  key: z.string(),
  label: z.string(),
  ok: z.boolean(),
  severity: z.enum(['REQUIRED', 'RECOMMENDED']),
  detail: z.string(),
});
export type WhatsappReadinessCheck = z.infer<typeof whatsappReadinessCheckSchema>;

export const whatsappReadinessResponseSchema = z.object({
  readyForParentsPwaOtp: z.boolean(),
  wahaConfigured: z.boolean(),
  wahaReachable: z.boolean(),
  webhookPublicUrlConfigured: z.boolean(),
  webhookSecretConfigured: z.boolean(),
  parentsPwaUrlConfigured: z.boolean(),
  parentsPwaPublicUrl: z.string().nullable(),
  fallbackSession: z.string().nullable(),
  workingBranchSessions: z.number().int().min(0),
  totalBranches: z.number().int().min(0),
  checks: z.array(whatsappReadinessCheckSchema),
});
export type WhatsappReadinessResponse = z.infer<typeof whatsappReadinessResponseSchema>;

// === Templates ===

export const whatsappTemplateDtoSchema = z.object({
  id: z.string().uuid(),
  branchId: z.string().uuid().nullable(),
  branchCode: z.string().nullable(),
  code: z.string(),
  name: z.string(),
  category: z.enum(WA_TEMPLATE_CATEGORIES),
  language: z.enum(WA_TEMPLATE_LANGUAGES),
  body: z.string(),
  variables: z.array(z.string()),
  isSystem: z.boolean(),
  isActive: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type WhatsappTemplateDto = z.infer<typeof whatsappTemplateDtoSchema>;

export const createWhatsappTemplateSchema = z.object({
  branchId: z.string().uuid().nullable().optional(),
  code: templateCodeSchema,
  name: z.string().trim().min(2, 'Nama template minimal 2 karakter.').max(120),
  category: z.enum(WA_TEMPLATE_CATEGORIES).default('CUSTOM'),
  language: z.enum(WA_TEMPLATE_LANGUAGES).default('ID'),
  body: z.string().trim().min(3, 'Isi template minimal 3 karakter.').max(4000),
  isActive: z.boolean().default(true),
});
export type CreateWhatsappTemplateInput = z.infer<typeof createWhatsappTemplateSchema>;

export const updateWhatsappTemplateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  category: z.enum(WA_TEMPLATE_CATEGORIES).optional(),
  language: z.enum(WA_TEMPLATE_LANGUAGES).optional(),
  body: z.string().trim().min(3).max(4000).optional(),
  isActive: z.boolean().optional(),
});
export type UpdateWhatsappTemplateInput = z.infer<typeof updateWhatsappTemplateSchema>;

export const listWhatsappTemplatesQuerySchema = z.object({
  branchId: z.string().uuid().optional(),
  category: z.enum(WA_TEMPLATE_CATEGORIES).optional(),
  language: z.enum(WA_TEMPLATE_LANGUAGES).optional(),
  activeOnly: booleanQueryParam,
});
export type ListWhatsappTemplatesQuery = z.infer<typeof listWhatsappTemplatesQuerySchema>;

export const previewWhatsappTemplateSchema = z.object({
  parentMemberId: z.string().uuid().optional(),
  parentId: z.string().uuid().optional(),
  branchId: z.string().uuid().optional(),
  variables: z.record(z.string()).optional(),
});
export type PreviewWhatsappTemplateInput = z.infer<typeof previewWhatsappTemplateSchema>;

export const previewWhatsappTemplateResponseSchema = z.object({
  rendered: z.string(),
  variablesUsed: z.record(z.string()),
  missingVariables: z.array(z.string()),
});
export type PreviewWhatsappTemplateResponse = z.infer<typeof previewWhatsappTemplateResponseSchema>;

// === Conversations & Messages ===

export const whatsappMatchedChildSummarySchema = z.object({
  id: z.string().uuid(),
  fullName: z.string(),
  nickname: z.string().nullable(),
  schoolLevel: z.string(),
  status: z.string(),
});
export type WhatsappMatchedChildSummary = z.infer<typeof whatsappMatchedChildSummarySchema>;

export const whatsappConversationDtoSchema = z.object({
  id: z.string().uuid(),
  branchId: z.string().uuid(),
  branchCode: z.string(),
  branchName: z.string(),
  sessionId: z.string().uuid(),
  remoteJid: z.string(),
  remoteLid: z.string().nullable(),
  contactPhone: z.string().nullable(),
  contactPushName: z.string().nullable(),
  matchedUserId: z.string().uuid().nullable(),
  matchedUserName: z.string().nullable(),
  matchedParentId: z.string().uuid().nullable(),
  matchedParentDisplayName: z.string().nullable(),
  isRegisteredParent: z.boolean(),
  receiveWaNotifications: z.boolean().nullable(),
  lastMessagePreview: z.string().nullable(),
  lastMessageDirection: z.enum(WA_MESSAGE_DIRECTIONS).nullable(),
  lastMessageAt: z.string().nullable(),
  unreadCount: z.number().int().min(0),
  status: z.enum(WA_CONVERSATION_STATUSES),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type WhatsappConversationDto = z.infer<typeof whatsappConversationDtoSchema>;

export const whatsappConversationDetailSchema = whatsappConversationDtoSchema.extend({
  children: z.array(whatsappMatchedChildSummarySchema),
});
export type WhatsappConversationDetailDto = z.infer<typeof whatsappConversationDetailSchema>;

export const listWhatsappConversationsQuerySchema = paginationQuerySchema.extend({
  branchId: z.string().uuid().optional(),
  filter: z.enum(WA_CONVERSATION_FILTERS).default('ALL'),
  search: z.string().trim().optional(),
});
export type ListWhatsappConversationsQuery = z.infer<typeof listWhatsappConversationsQuerySchema>;

export const paginatedWhatsappConversationsResponseSchema = paginatedResponseSchema(
  whatsappConversationDtoSchema,
);
export type PaginatedWhatsappConversationsResponse = z.infer<
  typeof paginatedWhatsappConversationsResponseSchema
>;

export const whatsappMessageDtoSchema = z.object({
  id: z.string().uuid(),
  branchId: z.string().uuid(),
  conversationId: z.string().uuid(),
  sessionId: z.string().uuid(),
  wahaMessageId: z.string().nullable(),
  direction: z.enum(WA_MESSAGE_DIRECTIONS),
  messageKind: z.enum(WA_MESSAGE_KINDS),
  templateId: z.string().uuid().nullable(),
  templateCode: z.string().nullable(),
  body: z.string(),
  hasMedia: z.boolean(),
  mediaMimeType: z.string().nullable(),
  mediaCaption: z.string().nullable(),
  deliveryStatus: z.enum(WA_DELIVERY_STATUSES),
  ackLevel: z.number().int().nullable(),
  errorMessage: z.string().nullable(),
  sentByUserId: z.string().uuid().nullable(),
  sentByUserName: z.string().nullable(),
  sentAt: z.string(),
  createdAt: z.string(),
});
export type WhatsappMessageDto = z.infer<typeof whatsappMessageDtoSchema>;

export const listWhatsappMessagesQuerySchema = paginationQuerySchema.extend({
  pageSize: z.coerce.number().int().min(1).max(200).default(50),
});
export type ListWhatsappMessagesQuery = z.infer<typeof listWhatsappMessagesQuerySchema>;

export const paginatedWhatsappMessagesResponseSchema = paginatedResponseSchema(
  whatsappMessageDtoSchema,
);
export type PaginatedWhatsappMessagesResponse = z.infer<
  typeof paginatedWhatsappMessagesResponseSchema
>;

export const relinkConversationSchema = z.object({
  parentId: z.string().uuid(),
  userId: z.string().uuid().optional(),
});
export type RelinkConversationInput = z.infer<typeof relinkConversationSchema>;

export const sendWhatsappMessageSchema = z
  .object({
    branchId: z.string().uuid().optional(),
    conversationId: z.string().uuid().optional(),
    parentMemberId: z.string().uuid().optional(),
    phoneWhatsapp: normalizedWhatsappSchema.optional(),
    mode: z.enum(['TEMPLATE', 'CUSTOM']),
    templateId: z.string().uuid().optional(),
    templateVariables: z.record(z.string()).optional(),
    customText: z.string().trim().min(1, 'Isi pesan wajib diisi.').max(4000).optional(),
    idempotencyKey: z.string().trim().min(4).max(128).optional(),
    forceSend: z.boolean().optional(),
  })
  .superRefine((val, ctx) => {
    if (!val.conversationId && !val.parentMemberId && !val.phoneWhatsapp) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Pilih percakapan, akun wali, atau masukkan nomor WhatsApp tujuan.',
        path: ['phoneWhatsapp'],
      });
    }
    if (val.mode === 'TEMPLATE' && !val.templateId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Template pesan wajib dipilih.',
        path: ['templateId'],
      });
    }
    if (val.mode === 'CUSTOM' && !val.customText) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Isi pesan kustom wajib diisi.',
        path: ['customText'],
      });
    }
  });
export type SendWhatsappMessageInput = z.infer<typeof sendWhatsappMessageSchema>;

export const sendWhatsappMessageResponseSchema = z.object({
  conversation: whatsappConversationDtoSchema,
  message: whatsappMessageDtoSchema,
});
export type SendWhatsappMessageResponse = z.infer<typeof sendWhatsappMessageResponseSchema>;

// === Notifications ===

export const staffNotificationDtoSchema = z.object({
  id: z.string().uuid(),
  recipientUserId: z.string().uuid(),
  branchId: z.string().uuid().nullable(),
  branchCode: z.string().nullable(),
  type: z.enum(STAFF_NOTIFICATION_TYPES),
  title: z.string(),
  body: z.string(),
  linkUrl: z.string().nullable(),
  metadata: z.record(z.unknown()),
  readAt: z.string().nullable(),
  createdAt: z.string(),
});
export type StaffNotificationDto = z.infer<typeof staffNotificationDtoSchema>;

export const listStaffNotificationsQuerySchema = paginationQuerySchema.extend({
  unreadOnly: booleanQueryParam,
});
export type ListStaffNotificationsQuery = z.infer<typeof listStaffNotificationsQuerySchema>;

export const paginatedStaffNotificationsResponseSchema = paginatedResponseSchema(
  staffNotificationDtoSchema,
);
export type PaginatedStaffNotificationsResponse = z.infer<
  typeof paginatedStaffNotificationsResponseSchema
>;

export const unreadCountResponseSchema = z.object({
  unreadCount: z.number().int().min(0),
});
export type UnreadCountResponse = z.infer<typeof unreadCountResponseSchema>;

// === Socket.IO Realtime Event Payloads ===

export interface WaConversationViewer {
  userId: string;
  fullName: string;
  role: (typeof USER_ROLES)[number];
  branchId: string | null;
}

export interface RealtimeServerToClientEvents {
  'notification:new': (payload: StaffNotificationDto) => void;
  'wa:message.inbound': (payload: {
    conversation: WhatsappConversationDto;
    message: WhatsappMessageDto;
  }) => void;
  'wa:message.outbound': (payload: {
    conversation: WhatsappConversationDto;
    message: WhatsappMessageDto;
  }) => void;
  'wa:message.ack': (payload: {
    branchId: string;
    conversationId: string;
    messageId: string;
    deliveryStatus: (typeof WA_DELIVERY_STATUSES)[number];
    ackLevel: number;
  }) => void;
  'wa:session.status': (payload: WhatsappSessionDto) => void;
  'wa:conversation.presence': (payload: {
    conversationId: string;
    viewers: WaConversationViewer[];
  }) => void;
}

export interface RealtimeClientToServerEvents {
  'wa:conversation:join': (payload: { conversationId: string; branchId: string }) => void;
  'wa:conversation:leave': (payload: { conversationId: string }) => void;
}
