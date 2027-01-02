import { presignedUrlQuerySchema, uuidParamSchema } from '@sakura/shared';
import type { OpenApiOperationSpec } from '../types';
import { AUTH_401, ROLE_403, VALIDATION_400, stdErrors } from './helpers';

export const PLATFORM_OPERATIONS: readonly OpenApiOperationSpec[] = [
  // ---------------------------------------------------------------------------
  // Storage
  // ---------------------------------------------------------------------------
  {
    method: 'post',
    path: '/api/v1/storage/upload',
    tag: 'Storage',
    operationId: 'uploadStorageObject',
    summary: 'Upload an image or document to S3 storage',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, `TEACHER`, or `PARENT` (category-specific RBAC enforced server-side).',
      'Request must use `multipart/form-data` with field `file` (max 10 MB) and `category`.',
      'Global roles (`SUPER_ADMIN`/`OWNER`) must specify `branchId` for branch-scoped asset categories.',
    ],
    relatedEndpoints: [
      'Next step: Attach the returned `objectKey` to branch (`PATCH /api/v1/branches/{id}` (`updateBranch`)), user (`PATCH /api/v1/users/{id}` (`updateUser`)), or student (`PATCH /api/v1/students/{id}` (`updateStudent`)).',
      'Refresh URL later: Call `GET /api/v1/storage/objects/{id}/url` (`getStorageObjectSignedUrl`).',
    ],
    sideEffects: [
      'Validates magic bytes / MIME type and stores file in IDrive e2 S3 bucket with SHA-256 checksum.',
      'Persists metadata row in `storage_objects` and returns a temporary presigned GET URL.',
    ],
    requestBody: {
      schemaRef: 'UploadStorageMultipartInputDto',
      contentType: 'multipart/form-data',
      description: 'Multipart upload containing binary `file`, required `category`, and optional `branchId`.',
    },
    responses: {
      '201': {
        description: 'File uploaded and temporary signed URL generated.',
        schemaRef: 'UploadStorageResponseDto',
        links: {
          getSignedUrl: {
            operationId: 'getStorageObjectSignedUrl',
            parameters: { id: '$response.body#/id' },
          },
          deleteObject: {
            operationId: 'deleteStorageObject',
            parameters: { id: '$response.body#/id' },
          },
        },
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': 'Role lacks permission for the requested category or branch (`STORAGE_CATEGORY_FORBIDDEN` / `STORAGE_BRANCH_FORBIDDEN`).',
        '413': 'File exceeds max upload limit (`STORAGE_FILE_TOO_LARGE`).',
        '422': 'Invalid multipart payload, missing `file`, or unsupported MIME type (`INVALID_STORAGE_FILE`).',
        '503': 'S3 object storage is unreachable (`STORAGE_UNAVAILABLE`).',
      }),
    },
  },
  {
    method: 'get',
    path: '/api/v1/storage/objects/{id}/url',
    tag: 'Storage',
    operationId: 'getStorageObjectSignedUrl',
    summary: 'Generate presigned GET URL for a stored file',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, `TEACHER`, or `PARENT`.',
      'Object must exist in `UPLOADED` status and be accessible under caller branch/ownership scope.',
    ],
    relatedEndpoints: [
      'Prerequisite: Obtain `id` from `POST /api/v1/storage/upload` (`uploadStorageObject`).',
    ],
    sideEffects: ['Signs a short-lived GET URL (`Content-Disposition: attachment` when `download=true`).'],
    pathParamsSchema: uuidParamSchema,
    queryParamsSchema: presignedUrlQuerySchema,
    paramDescriptions: {
      id: 'Storage object UUID.',
      download: 'Set `true` to force browser file download header.',
    },
    responses: {
      '200': {
        description: 'Short-lived presigned URL payload.',
        schemaRef: 'PresignedUrlResponseDto',
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Storage object not found or deleted (`STORAGE_OBJECT_NOT_FOUND`).',
        '503': 'S3 storage unavailable (`STORAGE_UNAVAILABLE`).',
      }),
    },
  },
  {
    method: 'delete',
    path: '/api/v1/storage/objects/{id}',
    tag: 'Storage',
    operationId: 'deleteStorageObject',
    summary: 'Delete an uploaded file from S3 storage',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, or `TEACHER`.',
      'Branch-scoped roles can only delete objects in their own branch.',
    ],
    relatedEndpoints: [
      'Prerequisite: Obtain `id` from `POST /api/v1/storage/upload` (`uploadStorageObject`).',
    ],
    sideEffects: ['Deletes object from S3 bucket and marks database row `status = DELETED` with `deletedAt`.'],
    pathParamsSchema: uuidParamSchema,
    paramDescriptions: { id: 'Storage object UUID.' },
    responses: {
      '204': { description: 'Object deleted.' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Storage object not found (`STORAGE_OBJECT_NOT_FOUND`).',
        '503': 'S3 storage unavailable (`STORAGE_UNAVAILABLE`).',
      }),
    },
  },

  // ---------------------------------------------------------------------------
  // Web Push
  // ---------------------------------------------------------------------------
  {
    method: 'get',
    path: '/api/v1/push/vapid-public-key',
    tag: 'Web Push',
    operationId: 'getVapidPublicKey',
    summary: 'Get server VAPID public key for Web Push',
    prerequisites: ['Authenticated session (any role).'],
    relatedEndpoints: [
      'Next step (Parents PWA): Register browser subscription via `POST /api/v1/push/subscriptions` (`subscribePushNotifications`).',
    ],
    sideEffects: ['Read-only; returns `enabled: false, publicKey: null` when VAPID keys are not configured.'],
    responses: {
      '200': {
        description: 'VAPID configuration status and public key.',
        schemaRef: 'VapidPublicKeyResponseDto',
      },
      ...stdErrors({ '401': AUTH_401 }),
    },
  },
  {
    method: 'get',
    path: '/api/v1/push/subscriptions/status',
    tag: 'Web Push',
    operationId: 'getPushSubscriptionStatus',
    summary: 'Check active Web Push subscriptions for parent',
    prerequisites: ['Authenticated role: `PARENT`.'],
    relatedEndpoints: [
      'Next step: Register a device via `POST /api/v1/push/subscriptions` (`subscribePushNotifications`) or test delivery via `POST /api/v1/push/test` (`sendTestPushNotification`).',
    ],
    sideEffects: ['Read-only count of active subscriptions owned by the current parent user.'],
    responses: {
      '200': {
        description: 'Subscription status and device count.',
        schemaRef: 'PushSubscriptionStatusResponseDto',
      },
      ...stdErrors({ '401': AUTH_401, '403': `${ROLE_403} (requires \`PARENT\`).` }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/push/subscriptions',
    tag: 'Web Push',
    operationId: 'subscribePushNotifications',
    summary: 'Register a parent device Web Push subscription',
    prerequisites: [
      'Authenticated role: `PARENT`.',
      'Blocked during impersonation (`@DisallowImpersonation()`).',
    ],
    relatedEndpoints: [
      'Prerequisite: Fetch VAPID public key via `GET /api/v1/push/vapid-public-key` (`getVapidPublicKey`).',
      'Next step: Send a test push via `POST /api/v1/push/test` (`sendTestPushNotification`).',
    ],
    sideEffects: ['Upserts device subscription endpoint keyed by user and endpoint URL.'],
    requestBody: { schemaRef: 'PushSubscriptionInputDto' },
    responses: {
      '200': {
        description: 'Updated subscription status.',
        schemaRef: 'PushSubscriptionStatusResponseDto',
        links: {
          sendTest: {
            operationId: 'sendTestPushNotification',
            description: 'Verify delivery to newly registered device.',
          },
        },
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': `${ROLE_403} (requires \`PARENT\`, no impersonation).`,
      }),
    },
  },
  {
    method: 'delete',
    path: '/api/v1/push/subscriptions',
    tag: 'Web Push',
    operationId: 'unsubscribePushNotifications',
    summary: 'Remove a parent device Web Push subscription',
    prerequisites: [
      'Authenticated role: `PARENT`.',
      'Blocked during impersonation (`@DisallowImpersonation()`).',
    ],
    relatedEndpoints: [
      'Prerequisite: Subscribed via `POST /api/v1/push/subscriptions` (`subscribePushNotifications`).',
    ],
    sideEffects: ['Deletes matching endpoint subscription for the current parent user.'],
    requestBody: { schemaRef: 'PushSubscriptionDeleteInputDto' },
    responses: {
      '200': {
        description: 'Updated subscription status after removal.',
        schemaRef: 'PushSubscriptionStatusResponseDto',
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': `${ROLE_403} (requires \`PARENT\`, no impersonation).`,
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/push/test',
    tag: 'Web Push',
    operationId: 'sendTestPushNotification',
    summary: 'Send test Web Push notification to parent devices',
    prerequisites: [
      'Authenticated role: `PARENT`.',
      'Blocked during impersonation (`@DisallowImpersonation()`).',
    ],
    relatedEndpoints: [
      'Prerequisite: Register at least one device via `POST /api/v1/push/subscriptions` (`subscribePushNotifications`).',
    ],
    sideEffects: [
      'Dispatches a sample push notification to every active subscription.',
      'Automatically deactivates subscriptions that return HTTP 410 Gone from the push gateway.',
      'Returns `{ sent: 0, failed: 0 }` when VAPID is disabled.',
    ],
    responses: {
      '200': {
        description: 'Counts of delivered and failed test push attempts.',
        schemaRef: 'PushTestResponseDto',
      },
      ...stdErrors({
        '401': AUTH_401,
        '403': `${ROLE_403} (requires \`PARENT\`, no impersonation).`,
      }),
    },
  },
];
