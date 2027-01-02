import {
  branchIdParamSchema,
  listStaffNotificationsQuerySchema,
  listWhatsappConversationsQuerySchema,
  listWhatsappMessagesQuerySchema,
  listWhatsappTemplatesQuerySchema,
  uuidParamSchema,
} from '@sakura/shared';
import type { OpenApiOperationSpec } from '../types';
import { AUTH_401, ROLE_403, VALIDATION_400, stdErrors } from './helpers';

export const WHATSAPP_OPERATIONS: readonly OpenApiOperationSpec[] = [
  // ---------------------------------------------------------------------------
  // WhatsApp Sessions
  // ---------------------------------------------------------------------------
  {
    method: 'get',
    path: '/api/v1/whatsapp/sessions',
    tag: 'WhatsApp',
    operationId: 'listWhatsappSessions',
    summary: 'List WAHA WhatsApp sessions for accessible branches',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (branch-scoped).'],
    relatedEndpoints: [
      'Next step: Initialize a session with `POST /api/v1/whatsapp/sessions/{branchId}/init` (`initWhatsappSession`) or check readiness with `GET /api/v1/whatsapp/readiness` (`getWhatsappReadiness`).',
    ],
    sideEffects: ['Queries live WAHA session status when reachable; gracefully reports `wahaReachable: false` otherwise.'],
    responses: {
      '200': {
        description: 'WAHA runtime flags and branch sessions list (`sessions: []` if none).',
        schemaRef: 'ListWhatsappSessionsResponseDto',
      },
      ...stdErrors({ '401': AUTH_401, '403': ROLE_403 }),
    },
  },
  {
    method: 'get',
    path: '/api/v1/whatsapp/readiness',
    tag: 'WhatsApp',
    operationId: 'getWhatsappReadiness',
    summary: 'Check WAHA Core, webhook, and Parents OTP readiness',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN`.'],
    relatedEndpoints: [
      'Related: API infra readiness is at `GET /health/ready` (`getHealthReady`).',
      'Next step: Once ready, parents can request OTPs at `POST /api/v1/auth/wa-otp/request` (`requestWaOtp`).',
    ],
    sideEffects: ['Read-only diagnostic check across env config, WAHA reachability, and branch session states.'],
    responses: {
      '200': {
        description: 'Readiness checks breakdown.',
        schemaRef: 'WhatsappReadinessResponseDto',
      },
      ...stdErrors({ '401': AUTH_401, '403': ROLE_403 }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/whatsapp/sessions/{branchId}/init',
    tag: 'WhatsApp',
    operationId: 'initWhatsappSession',
    summary: 'Create or update branch WAHA session and webhook',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).',
      'Blocked during impersonation (`@DisallowImpersonation()`).',
      'Requires `WAHA_BASE_URL` and `WAHA_API_KEY` configured.',
    ],
    relatedEndpoints: [
      'Next step (QR linking): `GET /api/v1/whatsapp/sessions/{branchId}/qr` (`getWhatsappSessionQr`).',
      'Next step (Remote pairing): `POST /api/v1/whatsapp/sessions/{branchId}/pairing-code` (`requestWhatsappPairingCode`).',
    ],
    sideEffects: ['Creates/starts session in WAHA Core, registers HMAC webhook URL, and writes `WA_SESSION_INITIALIZED` audit log.'],
    pathParamsSchema: branchIdParamSchema,
    requestBody: { schemaRef: 'InitWhatsappSessionInputDto', required: false },
    responses: {
      '200': {
        description: 'Initialized WAHA session state.',
        schemaRef: 'WhatsappSessionDto',
        links: {
          getQr: {
            operationId: 'getWhatsappSessionQr',
            parameters: { branchId: '$response.body#/branchId' },
          },
          requestPairingCode: {
            operationId: 'requestWhatsappPairingCode',
            parameters: { branchId: '$response.body#/branchId' },
          },
        },
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Branch not found (`BRANCH_NOT_FOUND`).',
        '502': 'WAHA Core returned an error (`WAHA_UPSTREAM_ERROR`).',
        '503': 'WAHA not configured (`WAHA_NOT_CONFIGURED`).',
      }),
    },
  },
  {
    method: 'get',
    path: '/api/v1/whatsapp/sessions/{branchId}/qr',
    tag: 'WhatsApp',
    operationId: 'getWhatsappSessionQr',
    summary: 'Fetch QR code to pair a branch WhatsApp device',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).',
      'Session must be initialized via `POST /api/v1/whatsapp/sessions/{branchId}/init` (`initWhatsappSession`).',
    ],
    relatedEndpoints: [
      'Prerequisite: `POST /api/v1/whatsapp/sessions/{branchId}/init` (`initWhatsappSession`).',
      'Alternative: `POST /api/v1/whatsapp/sessions/{branchId}/pairing-code` (`requestWhatsappPairingCode`).',
    ],
    sideEffects: ['Fetches live QR image/value from WAHA Core (`qrDataUrl: null` once already connected).'],
    pathParamsSchema: branchIdParamSchema,
    responses: {
      '200': { description: 'QR code payload and session status.', schemaRef: 'WhatsappQrResponseDto' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Session not found (`WA_SESSION_NOT_FOUND`).',
        '502': 'WAHA upstream error (`WAHA_UPSTREAM_ERROR`).',
        '503': 'WAHA not configured (`WAHA_NOT_CONFIGURED`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/whatsapp/sessions/{branchId}/pairing-code',
    tag: 'WhatsApp',
    operationId: 'requestWhatsappPairingCode',
    summary: 'Request 8-digit remote pairing code from WAHA',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).',
      'Blocked during impersonation (`@DisallowImpersonation()`).',
      'Session must exist and be awaiting pairing.',
    ],
    relatedEndpoints: [
      'Prerequisite: `POST /api/v1/whatsapp/sessions/{branchId}/init` (`initWhatsappSession`).',
    ],
    sideEffects: ['Calls WAHA Core pairing-code endpoint for the supplied phone number.'],
    pathParamsSchema: branchIdParamSchema,
    requestBody: { schemaRef: 'RequestPairingCodeInputDto' },
    responses: {
      '200': { description: '8-digit pairing code issued.', schemaRef: 'PairingCodeResponseDto' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Session not found (`WA_SESSION_NOT_FOUND`).',
        '502': 'WAHA upstream error (`WAHA_UPSTREAM_ERROR`).',
        '503': 'WAHA not configured (`WAHA_NOT_CONFIGURED`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/whatsapp/sessions/{branchId}/restart',
    tag: 'WhatsApp',
    operationId: 'restartWhatsappSession',
    summary: 'Restart a branch WAHA session',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).',
      'Blocked during impersonation (`@DisallowImpersonation()`).',
    ],
    relatedEndpoints: [
      'Related: Check updated status via `GET /api/v1/whatsapp/sessions` (`listWhatsappSessions`).',
    ],
    sideEffects: ['Restarts session in WAHA Core and updates stored session status.'],
    pathParamsSchema: branchIdParamSchema,
    responses: {
      '200': { description: 'Updated session state after restart.', schemaRef: 'WhatsappSessionDto' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Session not found (`WA_SESSION_NOT_FOUND`).',
        '502': 'WAHA upstream error (`WAHA_UPSTREAM_ERROR`).',
        '503': 'WAHA not configured (`WAHA_NOT_CONFIGURED`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/whatsapp/sessions/{branchId}/stop',
    tag: 'WhatsApp',
    operationId: 'stopWhatsappSession',
    summary: 'Stop a branch WAHA session',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).',
      'Blocked during impersonation (`@DisallowImpersonation()`).',
    ],
    relatedEndpoints: [
      'Next step: Resume later via `POST /api/v1/whatsapp/sessions/{branchId}/restart` (`restartWhatsappSession`).',
    ],
    sideEffects: ['Stops the WAHA session without logging out the paired device.'],
    pathParamsSchema: branchIdParamSchema,
    responses: {
      '200': { description: 'Updated session state (`STOPPED`).', schemaRef: 'WhatsappSessionDto' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Session not found (`WA_SESSION_NOT_FOUND`).',
        '502': 'WAHA upstream error (`WAHA_UPSTREAM_ERROR`).',
        '503': 'WAHA not configured (`WAHA_NOT_CONFIGURED`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/whatsapp/sessions/{branchId}/logout',
    tag: 'WhatsApp',
    operationId: 'logoutWhatsappSession',
    summary: 'Unlink and logout a branch WhatsApp device',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).',
      'Blocked during impersonation (`@DisallowImpersonation()`).',
    ],
    relatedEndpoints: [
      'Next step: Re-pair via `POST /api/v1/whatsapp/sessions/{branchId}/init` (`initWhatsappSession`) and `GET /api/v1/whatsapp/sessions/{branchId}/qr` (`getWhatsappSessionQr`).',
    ],
    sideEffects: ['Unlinks the paired WhatsApp device in WAHA and writes `WA_SESSION_LOGOUT` audit log.'],
    pathParamsSchema: branchIdParamSchema,
    responses: {
      '200': { description: 'Session logged out.', schemaRef: 'WhatsappSessionDto' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Session not found (`WA_SESSION_NOT_FOUND`).',
        '502': 'WAHA upstream error (`WAHA_UPSTREAM_ERROR`).',
        '503': 'WAHA not configured (`WAHA_NOT_CONFIGURED`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/whatsapp/sessions/{branchId}/sync-webhook',
    tag: 'WhatsApp',
    operationId: 'syncWhatsappSessionWebhook',
    summary: 'Re-register HMAC webhook config on WAHA session',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).',
      'Blocked during impersonation (`@DisallowImpersonation()`).',
    ],
    relatedEndpoints: [
      'Related: Webhook receiver is `POST /api/v1/whatsapp/webhooks/waha` (`receiveWahaWebhook`).',
    ],
    sideEffects: ['Pushes current webhook URL and HMAC secret settings to WAHA Core.'],
    pathParamsSchema: branchIdParamSchema,
    responses: {
      '200': { description: 'Webhook synchronized.', schemaRef: 'WhatsappSessionDto' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Session not found (`WA_SESSION_NOT_FOUND`).',
        '502': 'WAHA upstream error (`WAHA_UPSTREAM_ERROR`).',
        '503': 'WAHA not configured (`WAHA_NOT_CONFIGURED`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/whatsapp/sessions/{branchId}/sync-messages',
    tag: 'WhatsApp',
    operationId: 'syncWhatsappSessionMessages',
    summary: 'Pull recent chats and messages directly from WAHA',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).',
      'Session must exist in WAHA.',
    ],
    relatedEndpoints: [
      'Next step: Read synced threads via `GET /api/v1/whatsapp/conversations` (`listWhatsappConversations`).',
    ],
    sideEffects: ['Pull fallback for missed webhooks; idempotently imports chats and recent messages.'],
    pathParamsSchema: branchIdParamSchema,
    responses: {
      '200': {
        description: 'Sync summary showing scanned chats and imported messages.',
        schemaRef: 'SyncWahaMessagesResponseDto',
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Session not found (`WA_SESSION_NOT_FOUND`).',
        '502': 'WAHA upstream error (`WAHA_UPSTREAM_ERROR`).',
        '503': 'WAHA not configured (`WAHA_NOT_CONFIGURED`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/whatsapp/sessions/{branchId}/test-otp',
    tag: 'WhatsApp',
    operationId: 'sendWhatsappTestOtp',
    summary: 'Send a connectivity or OTP test message via WAHA',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).',
      'Blocked during impersonation (`@DisallowImpersonation()`).',
      'Branch WAHA session must be in `WORKING` status.',
    ],
    relatedEndpoints: [
      'Prerequisite: Confirm `WORKING` status via `GET /api/v1/whatsapp/sessions` (`listWhatsappSessions`).',
    ],
    sideEffects: ['Dispatches a live WhatsApp message and writes `WA_TEST_OTP_SENT` audit log.'],
    pathParamsSchema: branchIdParamSchema,
    requestBody: { schemaRef: 'TestOtpMessageInputDto' },
    responses: {
      '200': {
        description: 'Test message sent.',
        schemaRef: 'TestOtpMessageResponseDto',
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Session not found (`WA_SESSION_NOT_FOUND`).',
        '409': 'Session is not connected yet (`WA_SESSION_NOT_READY`).',
        '429': 'Rate limit exceeded (`WA_RATE_LIMITED`).',
        '502': 'WAHA upstream error (`WAHA_UPSTREAM_ERROR`).',
        '503': 'WAHA not configured (`WAHA_NOT_CONFIGURED`).',
      }),
    },
  },

  // ---------------------------------------------------------------------------
  // WhatsApp Messaging
  // ---------------------------------------------------------------------------
  {
    method: 'get',
    path: '/api/v1/whatsapp/conversations',
    tag: 'WhatsApp Messaging',
    operationId: 'listWhatsappConversations',
    summary: 'List two-way WhatsApp conversations',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (branch-scoped).'],
    relatedEndpoints: [
      'Next step: Load detail with `GET /api/v1/whatsapp/conversations/{id}` (`getWhatsappConversationById`) or history with `GET /api/v1/whatsapp/conversations/{id}/messages` (`listWhatsappMessages`).',
    ],
    sideEffects: ['Read-only; returns `data: []` when no conversations match filters.'],
    queryParamsSchema: listWhatsappConversationsQuerySchema,
    responses: {
      '200': {
        description: 'Paginated WhatsApp conversations.',
        schemaRef: 'PaginatedWhatsappConversationsResponseDto',
        links: {
          getConversation: {
            operationId: 'getWhatsappConversationById',
            parameters: { id: '$response.body#/data/0/id' },
          },
          listMessages: {
            operationId: 'listWhatsappMessages',
            parameters: { id: '$response.body#/data/0/id' },
          },
        },
      },
      ...stdErrors({ '400': VALIDATION_400, '401': AUTH_401, '403': ROLE_403 }),
    },
  },
  {
    method: 'get',
    path: '/api/v1/whatsapp/conversations/{id}',
    tag: 'WhatsApp Messaging',
    operationId: 'getWhatsappConversationById',
    summary: 'Get conversation detail with linked household and children',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).'],
    relatedEndpoints: [
      'Prerequisite: Discover IDs via `GET /api/v1/whatsapp/conversations` (`listWhatsappConversations`).',
      'Next step: Relink unknown phone via `POST /api/v1/whatsapp/conversations/{id}/relink-parent` (`relinkWhatsappConversationParent`) or reply via `POST /api/v1/whatsapp/messages/send` (`sendWhatsappMessage`).',
    ],
    sideEffects: ['Read-only.'],
    pathParamsSchema: uuidParamSchema,
    paramDescriptions: { id: 'Conversation UUID.' },
    responses: {
      '200': {
        description: 'Conversation detail with matched student summaries.',
        schemaRef: 'WhatsappConversationDetailDto',
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Conversation not found (`WA_CONVERSATION_NOT_FOUND`).',
      }),
    },
  },
  {
    method: 'get',
    path: '/api/v1/whatsapp/conversations/{id}/messages',
    tag: 'WhatsApp Messaging',
    operationId: 'listWhatsappMessages',
    summary: 'List message history inside a conversation',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).'],
    relatedEndpoints: [
      'Related: Mark thread read via `POST /api/v1/whatsapp/conversations/{id}/read` (`markWhatsappConversationRead`).',
    ],
    sideEffects: ['Read-only; returns `data: []` when empty.'],
    pathParamsSchema: uuidParamSchema,
    queryParamsSchema: listWhatsappMessagesQuerySchema,
    paramDescriptions: { id: 'Conversation UUID.' },
    responses: {
      '200': {
        description: 'Paginated messages.',
        schemaRef: 'PaginatedWhatsappMessagesResponseDto',
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Conversation not found (`WA_CONVERSATION_NOT_FOUND`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/whatsapp/conversations/{id}/read',
    tag: 'WhatsApp Messaging',
    operationId: 'markWhatsappConversationRead',
    summary: 'Mark conversation as read and send read receipt',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).'],
    relatedEndpoints: [
      'Prerequisite: Open thread via `GET /api/v1/whatsapp/conversations/{id}/messages` (`listWhatsappMessages`).',
    ],
    sideEffects: ['Resets `unreadCount` to `0` and triggers best-effort `sendSeen` via WAHA Core.'],
    pathParamsSchema: uuidParamSchema,
    paramDescriptions: { id: 'Conversation UUID.' },
    responses: {
      '200': { description: 'Updated conversation summary.', schemaRef: 'WhatsappConversationDto' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Conversation not found (`WA_CONVERSATION_NOT_FOUND`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/whatsapp/conversations/{id}/relink-parent',
    tag: 'WhatsApp Messaging',
    operationId: 'relinkWhatsappConversationParent',
    summary: 'Link unknown WhatsApp conversation to a parent household',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).'],
    relatedEndpoints: [
      'Prerequisite: Search households via `GET /api/v1/parents` (`listParents`).',
    ],
    sideEffects: ['Updates `matchedParentId` and `matchedUserId` so future messages show family context.'],
    pathParamsSchema: uuidParamSchema,
    requestBody: { schemaRef: 'RelinkConversationInputDto' },
    responses: {
      '200': {
        description: 'Relinked conversation detail.',
        schemaRef: 'WhatsappConversationDetailDto',
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Conversation or parent not found.',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/whatsapp/messages/send',
    tag: 'WhatsApp Messaging',
    operationId: 'sendWhatsappMessage',
    summary: 'Send outbound WhatsApp message via branch session',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).',
      'Blocked during impersonation (`@DisallowImpersonation()`).',
      'Target branch WAHA session must be `WORKING`.',
      'Opted-out guardians reject sending with `422 WA_RECIPIENT_OPTED_OUT` unless `forceSend: true`.',
    ],
    relatedEndpoints: [
      'Optional prerequisite: Preview template via `POST /api/v1/whatsapp/templates/{id}/preview` (`previewWhatsappTemplate`).',
      'Follow-up: Read thread updates via `GET /api/v1/whatsapp/conversations/{id}/messages` (`listWhatsappMessages`).',
    ],
    sideEffects: [
      'Supports optional `idempotencyKey` to prevent duplicate dispatches.',
      'Enforces Valkey outbound rate limiting (`429 WA_RATE_LIMITED`).',
      'Emits Socket.IO `wa:message.outbound` event and writes `WA_MESSAGE_SENT` audit log.',
    ],
    requestBody: { schemaRef: 'SendWhatsappMessageInputDto' },
    responses: {
      '200': {
        description: 'Message dispatched and stored.',
        schemaRef: 'SendWhatsappMessageResponseDto',
        links: {
          listMessages: {
            operationId: 'listWhatsappMessages',
            parameters: { id: '$response.body#/conversation/id' },
          },
        },
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Target conversation, parent member, or template not found.',
        '409': 'Branch WAHA session not connected (`WA_SESSION_NOT_READY`).',
        '422': 'Recipient opted out of WhatsApp notifications (`WA_RECIPIENT_OPTED_OUT`).',
        '429': 'Rate limit exceeded (`WA_RATE_LIMITED`).',
        '502': 'WAHA upstream error (`WAHA_UPSTREAM_ERROR`).',
        '503': 'WAHA not configured (`WAHA_NOT_CONFIGURED`).',
      }),
    },
  },

  // ---------------------------------------------------------------------------
  // WhatsApp Templates
  // ---------------------------------------------------------------------------
  {
    method: 'get',
    path: '/api/v1/whatsapp/templates',
    tag: 'WhatsApp Templates',
    operationId: 'listWhatsappTemplates',
    summary: 'List global and branch WhatsApp templates',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (branch-scoped).'],
    relatedEndpoints: [
      'Next step: Preview variable interpolation with `POST /api/v1/whatsapp/templates/{id}/preview` (`previewWhatsappTemplate`).',
    ],
    sideEffects: ['Read-only; returns `[]` when no templates match filters.'],
    queryParamsSchema: listWhatsappTemplatesQuerySchema,
    responses: {
      '200': {
        description: 'Array of templates (`[]` if empty).',
        schemaRef: 'WhatsappTemplateDto',
        isArray: true,
        links: {
          previewTemplate: {
            operationId: 'previewWhatsappTemplate',
            parameters: { id: '$response.body#/0/id' },
          },
        },
      },
      ...stdErrors({ '400': VALIDATION_400, '401': AUTH_401, '403': ROLE_403 }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/whatsapp/templates',
    tag: 'WhatsApp Templates',
    operationId: 'createWhatsappTemplate',
    summary: 'Create a WhatsApp message template',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN`.',
      'Only global roles may create global (`branchId: null`) templates.',
    ],
    relatedEndpoints: [
      'Next step: Test interpolation via `POST /api/v1/whatsapp/templates/{id}/preview` (`previewWhatsappTemplate`).',
    ],
    sideEffects: ['Auto-extracts `{{variable}}` placeholders from `body` and normalizes `code` to uppercase.'],
    requestBody: { schemaRef: 'CreateWhatsappTemplateInputDto' },
    responses: {
      '201': { description: 'Template created.', schemaRef: 'WhatsappTemplateDto' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '409': 'Template code already exists (`WA_TEMPLATE_CODE_EXISTS`).',
      }),
    },
  },
  {
    method: 'patch',
    path: '/api/v1/whatsapp/templates/{id}',
    tag: 'WhatsApp Templates',
    operationId: 'updateWhatsappTemplate',
    summary: 'Update a WhatsApp message template',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).'],
    relatedEndpoints: [
      'Prerequisite: List IDs via `GET /api/v1/whatsapp/templates` (`listWhatsappTemplates`).',
    ],
    sideEffects: ['Recomputes template `variables` array whenever `body` changes.'],
    pathParamsSchema: uuidParamSchema,
    requestBody: { schemaRef: 'UpdateWhatsappTemplateInputDto' },
    responses: {
      '200': { description: 'Template updated.', schemaRef: 'WhatsappTemplateDto' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Template not found (`WA_TEMPLATE_NOT_FOUND`).',
      }),
    },
  },
  {
    method: 'delete',
    path: '/api/v1/whatsapp/templates/{id}',
    tag: 'WhatsApp Templates',
    operationId: 'deleteWhatsappTemplate',
    summary: 'Delete a non-system WhatsApp template',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).',
      'System templates (`isSystem: true`) cannot be deleted (`409 WA_TEMPLATE_SYSTEM_LOCKED`).',
    ],
    relatedEndpoints: [
      'Prerequisite: Check `isSystem` via `GET /api/v1/whatsapp/templates` (`listWhatsappTemplates`).',
    ],
    sideEffects: ['Deletes the template permanently.'],
    pathParamsSchema: uuidParamSchema,
    responses: {
      '204': { description: 'Template deleted.' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Template not found (`WA_TEMPLATE_NOT_FOUND`).',
        '409': 'System template is locked (`WA_TEMPLATE_SYSTEM_LOCKED`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/whatsapp/templates/{id}/preview',
    tag: 'WhatsApp Templates',
    operationId: 'previewWhatsappTemplate',
    summary: 'Preview interpolated WhatsApp template text',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN`.'],
    relatedEndpoints: [
      'Next step: Send message with `POST /api/v1/whatsapp/messages/send` (`sendWhatsappMessage`).',
    ],
    sideEffects: ['Read-only preview; lists unresolved placeholders in `missingVariables`.'],
    pathParamsSchema: uuidParamSchema,
    requestBody: { schemaRef: 'PreviewWhatsappTemplateInputDto', required: false },
    responses: {
      '200': {
        description: 'Rendered message preview.',
        schemaRef: 'PreviewWhatsappTemplateResponseDto',
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Template not found (`WA_TEMPLATE_NOT_FOUND`).',
      }),
    },
  },

  // ---------------------------------------------------------------------------
  // WhatsApp Webhooks
  // ---------------------------------------------------------------------------
  {
    method: 'post',
    path: '/api/v1/whatsapp/webhooks/waha',
    tag: 'WhatsApp Webhooks',
    operationId: 'receiveWahaWebhook',
    summary: 'Receive WAHA Core inbound webhook events',
    security: [{ wahaWebhookHmac: [] }],
    prerequisites: [
      'Public machine-to-machine endpoint — no user session required.',
      'When `WAHA_WEBHOOK_SECRET` is set, header `X-Webhook-Hmac` must contain the valid HMAC-SHA512 signature over the raw request body.',
    ],
    relatedEndpoints: [
      'Configured via: `POST /api/v1/whatsapp/sessions/{branchId}/sync-webhook` (`syncWhatsappSessionWebhook`).',
      'Magic login trigger: Inbound text `LOGIN` issues a magic link consumed by `POST /api/v1/auth/wa-magic/verify` (`verifyWaMagicLink`).',
    ],
    sideEffects: [
      'Ignores unknown WAHA sessions safely with `200 { ok: true, ignored: true }`.',
      'Persists inbound messages, updates delivery ACKs, emits Socket.IO events (`wa:message.inbound`, `wa:message.ack`, `wa:session.status`, `notification:new`), and creates staff notifications.',
    ],
    extraParameters: [
      {
        name: 'x-webhook-hmac',
        in: 'header',
        required: false,
        description: 'Hex-encoded HMAC-SHA512 signature of the raw request body (required when `WAHA_WEBHOOK_SECRET` is configured).',
        schema: { type: 'string' },
        example: 'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
      },
    ],
    requestBody: { schemaRef: 'WahaWebhookEnvelopeInputDto' },
    responses: {
      '200': {
        description: 'Webhook accepted (or safely ignored for unrelated sessions).',
        schemaRef: 'WahaWebhookResponseDto',
      },
      ...stdErrors({
        '401': 'Invalid or missing HMAC signature (`INVALID_WEBHOOK_SIGNATURE`).',
      }),
    },
  },

  // ---------------------------------------------------------------------------
  // Notifications
  // ---------------------------------------------------------------------------
  {
    method: 'get',
    path: '/api/v1/notifications',
    tag: 'Notifications',
    operationId: 'listStaffNotifications',
    summary: 'List in-app notifications for active staff user',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, or `TEACHER`.'],
    relatedEndpoints: [
      'Badge count: `GET /api/v1/notifications/unread-count` (`getUnreadNotificationCount`).',
      'Mark read: `POST /api/v1/notifications/{id}/read` (`markStaffNotificationRead`) or `POST /api/v1/notifications/read-all` (`markAllStaffNotificationsRead`).',
    ],
    sideEffects: ['Read-only; strictly scoped to `recipientUserId = actor.userId`. Returns `data: []` if empty.'],
    queryParamsSchema: listStaffNotificationsQuerySchema,
    responses: {
      '200': {
        description: 'Paginated staff notifications.',
        schemaRef: 'PaginatedStaffNotificationsResponseDto',
        links: {
          markRead: {
            operationId: 'markStaffNotificationRead',
            parameters: { id: '$response.body#/data/0/id' },
          },
        },
      },
      ...stdErrors({ '400': VALIDATION_400, '401': AUTH_401, '403': ROLE_403 }),
    },
  },
  {
    method: 'get',
    path: '/api/v1/notifications/unread-count',
    tag: 'Notifications',
    operationId: 'getUnreadNotificationCount',
    summary: 'Get unread notification count for active staff user',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, or `TEACHER`.'],
    relatedEndpoints: [
      'Next step: Load list via `GET /api/v1/notifications` (`listStaffNotifications`).',
    ],
    sideEffects: ['Read-only lightweight counter query.'],
    responses: {
      '200': {
        description: 'Unread count.',
        schemaRef: 'UnreadCountResponseDto',
      },
      ...stdErrors({ '401': AUTH_401, '403': ROLE_403 }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/notifications/{id}/read',
    tag: 'Notifications',
    operationId: 'markStaffNotificationRead',
    summary: 'Mark a single staff notification as read',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, or `TEACHER`.'],
    relatedEndpoints: [
      'Prerequisite: Obtain `id` from `GET /api/v1/notifications` (`listStaffNotifications`).',
      'Bulk alternative: `POST /api/v1/notifications/read-all` (`markAllStaffNotificationsRead`).',
    ],
    sideEffects: ['Sets `readAt` timestamp if not already read.'],
    pathParamsSchema: uuidParamSchema,
    paramDescriptions: { id: 'Notification UUID.' },
    responses: {
      '200': { description: 'Updated notification.', schemaRef: 'StaffNotificationDto' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Notification not found (`NOTIFICATION_NOT_FOUND`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/notifications/read-all',
    tag: 'Notifications',
    operationId: 'markAllStaffNotificationsRead',
    summary: 'Mark all unread staff notifications as read',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, or `TEACHER`.'],
    relatedEndpoints: [
      'Verify badge count: `GET /api/v1/notifications/unread-count` (`getUnreadNotificationCount`).',
    ],
    sideEffects: ['Bulk updates `readAt` on all unread notifications owned by the current user.'],
    responses: {
      '200': {
        description: 'Number of notifications marked as read.',
        schemaRef: 'MarkAllNotificationsReadResponseDto',
      },
      ...stdErrors({ '401': AUTH_401, '403': ROLE_403 }),
    },
  },
];
