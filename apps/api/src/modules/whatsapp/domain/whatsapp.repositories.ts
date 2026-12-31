import type {
  ListStaffNotificationsQuery,
  ListWhatsappConversationsQuery,
  ListWhatsappMessagesQuery,
  ListWhatsappTemplatesQuery,
  StaffNotificationType,
  WaConversationStatus,
  WaDeliveryStatus,
  WaMessageDirection,
  WaMessageKind,
  WaSessionStatus,
  WaTemplateCategory,
  WaTemplateLanguage,
  WhatsappMatchedChildSummary,
} from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';

export const WHATSAPP_REPOSITORY = Symbol('WHATSAPP_REPOSITORY');
export const NOTIFICATIONS_REPOSITORY = Symbol('NOTIFICATIONS_REPOSITORY');

export interface BranchSummaryForWa {
  id: string;
  code: string;
  name: string;
  phoneWhatsapp: string | null;
}

export interface WhatsappSessionRecord {
  id: string;
  branchId: string;
  branchCode: string;
  branchName: string;
  sessionName: string;
  engine: string;
  status: WaSessionStatus;
  connectedPhone: string | null;
  connectedPushName: string | null;
  webhookConfigured: boolean;
  lastConnectedAt: Date | null;
  lastDisconnectedAt: Date | null;
  lastError: string | null;
  updatedAt: Date;
}

export interface UpsertWhatsappSessionInput {
  branchId: string;
  sessionName: string;
  engine: string;
  status: WaSessionStatus;
  connectedPhone?: string | null;
  connectedPushName?: string | null;
  webhookConfigured: boolean;
  lastConnectedAt?: Date | null;
  lastDisconnectedAt?: Date | null;
  lastError?: string | null;
  actorUserId?: string | null;
}

export interface WhatsappTemplateRecord {
  id: string;
  branchId: string | null;
  branchCode: string | null;
  code: string;
  name: string;
  category: WaTemplateCategory;
  language: WaTemplateLanguage;
  body: string;
  variables: string[];
  isSystem: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateWhatsappTemplateRecordInput {
  branchId: string | null;
  code: string;
  name: string;
  category: WaTemplateCategory;
  language: WaTemplateLanguage;
  body: string;
  variables: string[];
  isActive: boolean;
  createdByUserId: string | null;
}

export interface UpdateWhatsappTemplateRecordInput {
  name?: string;
  category?: WaTemplateCategory;
  language?: WaTemplateLanguage;
  body?: string;
  variables?: string[];
  isActive?: boolean;
  updatedByUserId: string | null;
}

export interface MatchedParentInfo {
  userId: string;
  userFullName: string;
  phoneWhatsapp: string;
  parentId: string;
  parentDisplayName: string;
  branchId: string;
  branchCode: string;
  branchName: string;
  branchPhoneWhatsapp: string | null;
  receiveWaNotifications: boolean;
  children: WhatsappMatchedChildSummary[];
}

export interface WhatsappConversationRecord {
  id: string;
  branchId: string;
  branchCode: string;
  branchName: string;
  sessionId: string;
  remoteJid: string;
  remoteLid: string | null;
  contactPhone: string | null;
  contactPushName: string | null;
  matchedUserId: string | null;
  matchedUserName: string | null;
  matchedParentId: string | null;
  matchedParentDisplayName: string | null;
  isRegisteredParent: boolean;
  receiveWaNotifications: boolean | null;
  lastMessagePreview: string | null;
  lastMessageDirection: WaMessageDirection | null;
  lastMessageAt: Date | null;
  unreadCount: number;
  status: WaConversationStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface WhatsappConversationDetailRecord extends WhatsappConversationRecord {
  children: WhatsappMatchedChildSummary[];
}

export interface WhatsappMessageRecord {
  id: string;
  branchId: string;
  conversationId: string;
  sessionId: string;
  wahaMessageId: string | null;
  direction: WaMessageDirection;
  messageKind: WaMessageKind;
  templateId: string | null;
  templateCode: string | null;
  body: string;
  hasMedia: boolean;
  mediaMimeType: string | null;
  mediaCaption: string | null;
  deliveryStatus: WaDeliveryStatus;
  ackLevel: number | null;
  errorMessage: string | null;
  sentByUserId: string | null;
  sentByUserName: string | null;
  sentAt: Date;
  createdAt: Date;
}

export interface UpsertConversationInput {
  branchId: string;
  sessionId: string;
  remoteJid: string;
  remoteLid?: string | null;
  contactPhone?: string | null;
  contactPushName?: string | null;
  matchedUserId?: string | null;
  matchedParentId?: string | null;
  isRegisteredParent?: boolean;
  lastMessagePreview?: string | null;
  lastMessageDirection?: WaMessageDirection | null;
  lastMessageAt?: Date | null;
  incrementUnread?: boolean;
}

export interface InsertMessageInput {
  branchId: string;
  conversationId: string;
  sessionId: string;
  wahaMessageId?: string | null;
  direction: WaMessageDirection;
  messageKind: WaMessageKind;
  templateId?: string | null;
  body: string;
  hasMedia?: boolean;
  mediaMimeType?: string | null;
  mediaCaption?: string | null;
  deliveryStatus: WaDeliveryStatus;
  ackLevel?: number | null;
  errorMessage?: string | null;
  sentByUserId?: string | null;
  idempotencyKey?: string | null;
  sentAt?: Date;
}

export interface StaffNotificationRecord {
  id: string;
  recipientUserId: string;
  branchId: string | null;
  branchCode: string | null;
  type: StaffNotificationType;
  title: string;
  body: string;
  linkUrl: string | null;
  metadata: Record<string, unknown>;
  readAt: Date | null;
  createdAt: Date;
}

export interface CreateNotificationInput {
  recipientUserId: string;
  branchId: string | null;
  type: StaffNotificationType;
  title: string;
  body: string;
  linkUrl: string | null;
  metadata: Record<string, unknown>;
}

export interface WhatsappRepository {
  // Sessions (actor-scoped)
  listAccessibleBranches(actor: ActorContext): Promise<BranchSummaryForWa[]>;
  listSessions(actor: ActorContext): Promise<WhatsappSessionRecord[]>;
  findSessionByBranchId(actor: ActorContext, branchId: string): Promise<WhatsappSessionRecord | null>;
  upsertSession(actor: ActorContext, input: UpsertWhatsappSessionInput): Promise<WhatsappSessionRecord>;

  // Sessions (system context — webhook / OTP)
  findSessionByNameSystem(sessionName: string): Promise<WhatsappSessionRecord | null>;
  findSessionByBranchIdSystem(branchId: string): Promise<WhatsappSessionRecord | null>;
  updateSessionStatusSystem(params: {
    sessionId: string;
    status: WaSessionStatus;
    connectedPhone?: string | null;
    connectedPushName?: string | null;
    lastConnectedAt?: Date | null;
    lastDisconnectedAt?: Date | null;
    lastError?: string | null;
  }): Promise<WhatsappSessionRecord>;

  // Templates
  listTemplates(actor: ActorContext, query: ListWhatsappTemplatesQuery): Promise<WhatsappTemplateRecord[]>;
  findTemplateById(actor: ActorContext, id: string): Promise<WhatsappTemplateRecord | null>;
  findTemplateByCodeSystem(code: string, branchId?: string | null): Promise<WhatsappTemplateRecord | null>;
  countSystemTemplates(actor: ActorContext): Promise<{ hasInvite: boolean; hasOtp: boolean }>;
  createTemplate(actor: ActorContext, input: CreateWhatsappTemplateRecordInput): Promise<WhatsappTemplateRecord>;
  updateTemplate(
    actor: ActorContext,
    id: string,
    input: UpdateWhatsappTemplateRecordInput,
  ): Promise<WhatsappTemplateRecord>;
  deleteTemplate(actor: ActorContext, id: string): Promise<void>;

  // Parent Matching
  findParentMemberById(actor: ActorContext, parentMemberId: string): Promise<MatchedParentInfo | null>;
  findParentById(actor: ActorContext, parentId: string): Promise<MatchedParentInfo | null>;
  matchParentByPhoneSystem(phoneE164: string, preferredBranchId?: string | null): Promise<MatchedParentInfo | null>;
  listBranchAlertRecipientIdsSystem(branchId: string): Promise<string[]>;

  // Conversations & Messages
  listConversations(
    actor: ActorContext,
    query: ListWhatsappConversationsQuery,
  ): Promise<{ data: WhatsappConversationRecord[]; total: number }>;
  findConversationById(
    actor: ActorContext,
    conversationId: string,
  ): Promise<WhatsappConversationDetailRecord | null>;
  findConversationByIdempotencyKey(
    actor: ActorContext,
    branchId: string,
    idempotencyKey: string,
  ): Promise<{ conversation: WhatsappConversationRecord; message: WhatsappMessageRecord } | null>;
  listMessages(
    actor: ActorContext,
    conversationId: string,
    query: ListWhatsappMessagesQuery,
  ): Promise<{ data: WhatsappMessageRecord[]; total: number }>;
  upsertConversation(actor: ActorContext, input: UpsertConversationInput): Promise<WhatsappConversationRecord>;
  upsertConversationSystem(input: UpsertConversationInput): Promise<WhatsappConversationRecord>;
  insertMessage(actor: ActorContext, input: InsertMessageInput): Promise<WhatsappMessageRecord>;
  insertMessageSystem(input: InsertMessageInput): Promise<WhatsappMessageRecord | null>;
  resetConversationUnread(actor: ActorContext, conversationId: string): Promise<WhatsappConversationRecord>;
  relinkConversationParent(
    actor: ActorContext,
    conversationId: string,
    parentId: string,
    userId: string | null,
  ): Promise<WhatsappConversationDetailRecord>;
  updateMessageAckSystem(params: {
    sessionId: string;
    wahaMessageId: string;
    deliveryStatus: WaDeliveryStatus;
    ackLevel: number;
  }): Promise<{ messageId: string; conversationId: string; branchId: string } | null>;
}

export interface NotificationsRepository {
  listForUser(
    actor: ActorContext,
    query: ListStaffNotificationsQuery,
  ): Promise<{ data: StaffNotificationRecord[]; total: number }>;
  countUnreadForUser(actor: ActorContext): Promise<number>;
  markRead(actor: ActorContext, notificationId: string): Promise<StaffNotificationRecord | null>;
  markAllRead(actor: ActorContext): Promise<number>;
  createManySystem(inputs: CreateNotificationInput[]): Promise<StaffNotificationRecord[]>;
}
