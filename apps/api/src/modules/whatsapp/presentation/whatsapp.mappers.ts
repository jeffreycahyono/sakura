import type {
  StaffNotificationDto,
  WhatsappConversationDetailDto,
  WhatsappConversationDto,
  WhatsappMessageDto,
  WhatsappSessionDto,
  WhatsappTemplateDto,
} from '@sakura/shared';
import type {
  StaffNotificationRecord,
  WhatsappConversationDetailRecord,
  WhatsappConversationRecord,
  WhatsappMessageRecord,
  WhatsappSessionRecord,
  WhatsappTemplateRecord,
} from '../domain/whatsapp.repositories';

export function mapSessionToDto(row: WhatsappSessionRecord): WhatsappSessionDto {
  return {
    id: row.id,
    branchId: row.branchId,
    branchCode: row.branchCode,
    branchName: row.branchName,
    sessionName: row.sessionName,
    engine: row.engine,
    status: row.status,
    connectedPhone: row.connectedPhone,
    connectedPushName: row.connectedPushName,
    webhookConfigured: row.webhookConfigured,
    lastConnectedAt: row.lastConnectedAt ? row.lastConnectedAt.toISOString() : null,
    lastDisconnectedAt: row.lastDisconnectedAt ? row.lastDisconnectedAt.toISOString() : null,
    lastError: row.lastError,
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function mapTemplateToDto(row: WhatsappTemplateRecord): WhatsappTemplateDto {
  return {
    id: row.id,
    branchId: row.branchId,
    branchCode: row.branchCode,
    code: row.code,
    name: row.name,
    category: row.category,
    language: row.language,
    body: row.body,
    variables: row.variables,
    isSystem: row.isSystem,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function mapConversationToDto(row: WhatsappConversationRecord): WhatsappConversationDto {
  return {
    id: row.id,
    branchId: row.branchId,
    branchCode: row.branchCode,
    branchName: row.branchName,
    sessionId: row.sessionId,
    remoteJid: row.remoteJid,
    remoteLid: row.remoteLid,
    contactPhone: row.contactPhone,
    contactPushName: row.contactPushName,
    matchedUserId: row.matchedUserId,
    matchedUserName: row.matchedUserName,
    matchedParentId: row.matchedParentId,
    matchedParentDisplayName: row.matchedParentDisplayName,
    isRegisteredParent: row.isRegisteredParent,
    receiveWaNotifications: row.receiveWaNotifications,
    lastMessagePreview: row.lastMessagePreview,
    lastMessageDirection: row.lastMessageDirection,
    lastMessageAt: row.lastMessageAt ? row.lastMessageAt.toISOString() : null,
    unreadCount: row.unreadCount,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function mapConversationDetailToDto(
  row: WhatsappConversationDetailRecord,
): WhatsappConversationDetailDto {
  return {
    ...mapConversationToDto(row),
    children: row.children,
  };
}

export function mapMessageToDto(row: WhatsappMessageRecord): WhatsappMessageDto {
  return {
    id: row.id,
    branchId: row.branchId,
    conversationId: row.conversationId,
    sessionId: row.sessionId,
    wahaMessageId: row.wahaMessageId,
    direction: row.direction,
    messageKind: row.messageKind,
    templateId: row.templateId,
    templateCode: row.templateCode,
    body: row.body,
    hasMedia: row.hasMedia,
    mediaMimeType: row.mediaMimeType,
    mediaCaption: row.mediaCaption,
    deliveryStatus: row.deliveryStatus,
    ackLevel: row.ackLevel,
    errorMessage: row.errorMessage,
    sentByUserId: row.sentByUserId,
    sentByUserName: row.sentByUserName,
    sentAt: row.sentAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
  };
}

export function mapNotificationToDto(row: StaffNotificationRecord): StaffNotificationDto {
  return {
    id: row.id,
    recipientUserId: row.recipientUserId,
    branchId: row.branchId,
    branchCode: row.branchCode,
    type: row.type,
    title: row.title,
    body: row.body,
    linkUrl: row.linkUrl,
    metadata: row.metadata,
    readAt: row.readAt ? row.readAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}
