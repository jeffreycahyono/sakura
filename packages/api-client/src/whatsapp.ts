import {
  listWhatsappSessionsResponseSchema,
  paginatedWhatsappConversationsResponseSchema,
  paginatedWhatsappMessagesResponseSchema,
  pairingCodeResponseSchema,
  previewWhatsappTemplateResponseSchema,
  sendWhatsappMessageResponseSchema,
  syncWahaMessagesResponseSchema,
  whatsappConversationDetailSchema,
  whatsappConversationDtoSchema,
  whatsappQrResponseSchema,
  whatsappReadinessResponseSchema,
  whatsappSessionDtoSchema,
  whatsappTemplateDtoSchema,
  type CreateWhatsappTemplateInput,
  type InitWhatsappSessionInput,
  type ListWhatsappConversationsQuery,
  type ListWhatsappMessagesQuery,
  type ListWhatsappSessionsResponse,
  type ListWhatsappTemplatesQuery,
  type PaginatedWhatsappConversationsResponse,
  type PaginatedWhatsappMessagesResponse,
  type PairingCodeResponse,
  type PreviewWhatsappTemplateInput,
  type PreviewWhatsappTemplateResponse,
  type RelinkConversationInput,
  type RequestPairingCodeInput,
  type SendWhatsappMessageInput,
  type SendWhatsappMessageResponse,
  type SyncWahaMessagesResponse,
  type TestOtpMessageInput,
  type UpdateWhatsappTemplateInput,
  type WhatsappConversationDetailDto,
  type WhatsappConversationDto,
  type WhatsappQrResponse,
  type WhatsappReadinessResponse,
  type WhatsappSessionDto,
  type WhatsappTemplateDto,
} from '@sakura/shared';
import { z } from 'zod';
import type { RequestOptions } from './http.js';

type RequestFn = <T>(
  path: string,
  options: RequestOptions,
  schema?: z.ZodSchema<T>,
) => Promise<T>;

const templateListSchema = z.array(whatsappTemplateDtoSchema);
const testOtpResponseSchema = z.object({
  ok: z.literal(true),
  sessionName: z.string(),
  wahaMessageId: z.string().nullable(),
});

export function createWhatsappApiModule(request: RequestFn) {
  return {
    whatsapp: {
      readiness: (): Promise<WhatsappReadinessResponse> =>
        request('/api/v1/whatsapp/readiness', { method: 'GET' }, whatsappReadinessResponseSchema),
      sessions: {
        list: (): Promise<ListWhatsappSessionsResponse> =>
          request('/api/v1/whatsapp/sessions', { method: 'GET' }, listWhatsappSessionsResponseSchema),
        init: (branchId: string, input?: InitWhatsappSessionInput): Promise<WhatsappSessionDto> =>
          request(
            `/api/v1/whatsapp/sessions/${encodeURIComponent(branchId)}/init`,
            { method: 'POST', body: input ?? {} },
            whatsappSessionDtoSchema,
          ),
        getQr: (branchId: string): Promise<WhatsappQrResponse> =>
          request(
            `/api/v1/whatsapp/sessions/${encodeURIComponent(branchId)}/qr`,
            { method: 'GET' },
            whatsappQrResponseSchema,
          ),
        requestPairingCode: (
          branchId: string,
          input: RequestPairingCodeInput,
        ): Promise<PairingCodeResponse> =>
          request(
            `/api/v1/whatsapp/sessions/${encodeURIComponent(branchId)}/pairing-code`,
            { method: 'POST', body: input },
            pairingCodeResponseSchema,
          ),
        restart: (branchId: string): Promise<WhatsappSessionDto> =>
          request(
            `/api/v1/whatsapp/sessions/${encodeURIComponent(branchId)}/restart`,
            { method: 'POST' },
            whatsappSessionDtoSchema,
          ),
        stop: (branchId: string): Promise<WhatsappSessionDto> =>
          request(
            `/api/v1/whatsapp/sessions/${encodeURIComponent(branchId)}/stop`,
            { method: 'POST' },
            whatsappSessionDtoSchema,
          ),
        logout: (branchId: string): Promise<WhatsappSessionDto> =>
          request(
            `/api/v1/whatsapp/sessions/${encodeURIComponent(branchId)}/logout`,
            { method: 'POST' },
            whatsappSessionDtoSchema,
          ),
        syncWebhook: (branchId: string): Promise<WhatsappSessionDto> =>
          request(
            `/api/v1/whatsapp/sessions/${encodeURIComponent(branchId)}/sync-webhook`,
            { method: 'POST' },
            whatsappSessionDtoSchema,
          ),
        syncMessages: (branchId: string): Promise<SyncWahaMessagesResponse> =>
          request(
            `/api/v1/whatsapp/sessions/${encodeURIComponent(branchId)}/sync-messages`,
            { method: 'POST' },
            syncWahaMessagesResponseSchema,
          ),
        sendTestOtp: (
          branchId: string,
          input: TestOtpMessageInput,
        ): Promise<{ ok: true; sessionName: string; wahaMessageId: string | null }> =>
          request(
            `/api/v1/whatsapp/sessions/${encodeURIComponent(branchId)}/test-otp`,
            { method: 'POST', body: input },
            testOtpResponseSchema,
          ),
      },
      templates: {
        list: (query?: Partial<ListWhatsappTemplatesQuery>): Promise<WhatsappTemplateDto[]> =>
          request(
            '/api/v1/whatsapp/templates',
            { method: 'GET', query: query as Record<string, string | number | boolean | undefined> },
            templateListSchema,
          ),
        create: (input: CreateWhatsappTemplateInput): Promise<WhatsappTemplateDto> =>
          request('/api/v1/whatsapp/templates', { method: 'POST', body: input }, whatsappTemplateDtoSchema),
        update: (id: string, input: UpdateWhatsappTemplateInput): Promise<WhatsappTemplateDto> =>
          request(
            `/api/v1/whatsapp/templates/${encodeURIComponent(id)}`,
            { method: 'PATCH', body: input },
            whatsappTemplateDtoSchema,
          ),
        delete: (id: string): Promise<void> =>
          request<void>(`/api/v1/whatsapp/templates/${encodeURIComponent(id)}`, {
            method: 'DELETE',
          }),
        preview: (
          id: string,
          input: PreviewWhatsappTemplateInput,
        ): Promise<PreviewWhatsappTemplateResponse> =>
          request(
            `/api/v1/whatsapp/templates/${encodeURIComponent(id)}/preview`,
            { method: 'POST', body: input },
            previewWhatsappTemplateResponseSchema,
          ),
      },
      conversations: {
        list: (
          query?: Partial<ListWhatsappConversationsQuery>,
        ): Promise<PaginatedWhatsappConversationsResponse> =>
          request(
            '/api/v1/whatsapp/conversations',
            { method: 'GET', query: query as Record<string, string | number | boolean | undefined> },
            paginatedWhatsappConversationsResponseSchema,
          ),
        get: (id: string): Promise<WhatsappConversationDetailDto> =>
          request(
            `/api/v1/whatsapp/conversations/${encodeURIComponent(id)}`,
            { method: 'GET' },
            whatsappConversationDetailSchema,
          ),
        listMessages: (
          id: string,
          query?: Partial<ListWhatsappMessagesQuery>,
        ): Promise<PaginatedWhatsappMessagesResponse> =>
          request(
            `/api/v1/whatsapp/conversations/${encodeURIComponent(id)}/messages`,
            { method: 'GET', query: query as Record<string, string | number | boolean | undefined> },
            paginatedWhatsappMessagesResponseSchema,
          ),
        markRead: (id: string): Promise<WhatsappConversationDto> =>
          request(
            `/api/v1/whatsapp/conversations/${encodeURIComponent(id)}/read`,
            { method: 'POST' },
            whatsappConversationDtoSchema,
          ),
        relinkParent: (
          id: string,
          input: RelinkConversationInput,
        ): Promise<WhatsappConversationDetailDto> =>
          request(
            `/api/v1/whatsapp/conversations/${encodeURIComponent(id)}/relink-parent`,
            { method: 'POST', body: input },
            whatsappConversationDetailSchema,
          ),
      },
      messages: {
        send: (input: SendWhatsappMessageInput): Promise<SendWhatsappMessageResponse> =>
          request(
            '/api/v1/whatsapp/messages/send',
            { method: 'POST', body: input },
            sendWhatsappMessageResponseSchema,
          ),
      },
    },
  };
}
