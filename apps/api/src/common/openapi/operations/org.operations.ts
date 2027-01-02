import {
  branchIdParamSchema,
  listBranchesQuerySchema,
  listRoomsQuerySchema,
  listUsersQuerySchema,
  uuidParamSchema,
} from '@sakura/shared';
import type { OpenApiOperationSpec } from '../types';
import { AUTH_401, ROLE_403, VALIDATION_400, stdErrors } from './helpers';

export const ORG_OPERATIONS: readonly OpenApiOperationSpec[] = [
  // ---------------------------------------------------------------------------
  // Branches
  // ---------------------------------------------------------------------------
  {
    method: 'get',
    path: '/api/v1/branches',
    tag: 'Branches',
    operationId: 'listBranches',
    summary: 'List accessible branches with staff and room counts',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, or `TEACHER`.',
      'Branch-scoped roles only see their own assigned branch via PostgreSQL RLS.',
    ],
    relatedEndpoints: [
      'Next step: Fetch full branch detail with `GET /api/v1/branches/{id}` (`getBranchById`).',
      'Next step: Manage branch rooms via `GET /api/v1/branches/{branchId}/rooms` (`listRoomsByBranch`).',
    ],
    sideEffects: ['Generates short-lived presigned GET URLs for `logoUrl` and `directorSignatureUrl` when present.', 'Returns `[]` when no branches match filters.'],
    queryParamsSchema: listBranchesQuerySchema,
    paramDescriptions: {
      search: 'Search by branch code or name.',
      isActive: 'Filter active/inactive branches.',
    },
    responses: {
      '200': {
        description: 'Array of branches with counts (`[]` if empty).',
        schemaRef: 'BranchWithCountsDto',
        isArray: true,
        links: {
          getBranchById: {
            operationId: 'getBranchById',
            parameters: { id: '$response.body#/0/id' },
            description: 'Get details for a branch in the list.',
          },
          listRoomsByBranch: {
            operationId: 'listRoomsByBranch',
            parameters: { branchId: '$response.body#/0/id' },
            description: 'List optional rooms belonging to the branch.',
          },
        },
      },
      ...stdErrors({ '400': VALIDATION_400, '401': AUTH_401, '403': ROLE_403 }),
    },
  },
  {
    method: 'get',
    path: '/api/v1/branches/{id}',
    tag: 'Branches',
    operationId: 'getBranchById',
    summary: 'Get branch details by ID',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, or `TEACHER`.',
      'Branch-scoped roles can only read their own `branchId`.',
    ],
    relatedEndpoints: [
      'Prerequisite: Discover IDs via `GET /api/v1/branches` (`listBranches`).',
      'Next step: Update settings via `PATCH /api/v1/branches/{id}` (`updateBranch`) or inspect WhatsApp session via `GET /api/v1/whatsapp/sessions/{branchId}/qr` (`getWhatsappSessionQr`).',
    ],
    sideEffects: ['Resolves temporary signed URLs for stored branch logo and director signature.'],
    pathParamsSchema: uuidParamSchema,
    paramDescriptions: { id: 'Branch UUID.' },
    responses: {
      '200': {
        description: 'Branch profile with counts and signed asset URLs.',
        schemaRef: 'BranchWithCountsDto',
        links: {
          updateBranch: {
            operationId: 'updateBranch',
            parameters: { id: '$response.body#/id' },
            description: 'Update this branch configuration.',
          },
          listRoomsByBranch: {
            operationId: 'listRoomsByBranch',
            parameters: { branchId: '$response.body#/id' },
            description: 'List rooms inside this branch.',
          },
        },
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Branch not found or inaccessible (`BRANCH_NOT_FOUND`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/branches',
    tag: 'Branches',
    operationId: 'createBranch',
    summary: 'Create a new Sakamoto branch',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN` or `OWNER`.',
      'Branch `code` must be unique (auto-normalized to uppercase).',
      'If setting `logoUrl` or `directorSignatureUrl`, upload first via `POST /api/v1/storage/upload` (`uploadStorageObject`).',
    ],
    relatedEndpoints: [
      'Optional prerequisite: Upload branch assets via `POST /api/v1/storage/upload` (`uploadStorageObject`).',
      'Next step: Add rooms via `POST /api/v1/branches/{branchId}/rooms` (`createRoom`), staff via `POST /api/v1/users` (`createStaffUser`), or WhatsApp session via `POST /api/v1/whatsapp/sessions/{branchId}/init` (`initWhatsappSession`).',
    ],
    sideEffects: ['Persists branch row in PostgreSQL and resolves signed URLs for any attached storage keys.'],
    requestBody: {
      schemaRef: 'CreateBranchInputDto',
    },
    responses: {
      '201': {
        description: 'Branch created.',
        schemaRef: 'BranchWithCountsDto',
        links: {
          createRoom: {
            operationId: 'createRoom',
            parameters: { branchId: '$response.body#/id' },
            description: 'Add an optional room to the newly created branch.',
          },
          initWhatsappSession: {
            operationId: 'initWhatsappSession',
            parameters: { branchId: '$response.body#/id' },
            description: 'Initialize the WAHA WhatsApp session for this branch.',
          },
        },
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '409': 'Branch code already exists (`BRANCH_CODE_EXISTS`).',
        '422': 'Invalid storage reference key (`STORAGE_REFERENCE_INVALID`).',
      }),
    },
  },
  {
    method: 'patch',
    path: '/api/v1/branches/{id}',
    tag: 'Branches',
    operationId: 'updateBranch',
    summary: 'Update branch profile and academic policies',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN` or `OWNER`.',
      'Target branch must exist.',
    ],
    relatedEndpoints: [
      'Prerequisite: Retrieve current values via `GET /api/v1/branches/{id}` (`getBranchById`).',
      'Asset upload: Upload new logo/signature first with `POST /api/v1/storage/upload` (`uploadStorageObject`).',
    ],
    sideEffects: ['Updates branch settings including `showEhbNumericScore` (controls numeric vs predicate display for parents) and `defaultMaxSlotCapacity` (soft cap).'],
    pathParamsSchema: uuidParamSchema,
    paramDescriptions: { id: 'Branch UUID to update.' },
    requestBody: {
      schemaRef: 'UpdateBranchInputDto',
    },
    responses: {
      '200': {
        description: 'Branch updated.',
        schemaRef: 'BranchWithCountsDto',
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Branch not found (`BRANCH_NOT_FOUND`).',
        '409': 'Updated branch code conflicts with another branch (`BRANCH_CODE_EXISTS`).',
        '422': 'Invalid storage object reference (`STORAGE_REFERENCE_INVALID`).',
      }),
    },
  },

  // ---------------------------------------------------------------------------
  // Rooms (Optional)
  // ---------------------------------------------------------------------------
  {
    method: 'get',
    path: '/api/v1/branches/{branchId}/rooms',
    tag: 'Rooms (Optional)',
    operationId: 'listRoomsByBranch',
    summary: 'List optional classrooms for a branch',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, or `TEACHER`.',
      'Branch-scoped roles may only query their own `branchId`.',
    ],
    relatedEndpoints: [
      'Prerequisite: Retrieve `branchId` from `GET /api/v1/branches` (`listBranches`).',
      'Next step: Create a room with `POST /api/v1/branches/{branchId}/rooms` (`createRoom`).',
    ],
    sideEffects: ['Read-only; returns `[]` when the branch has no rooms configured.'],
    pathParamsSchema: branchIdParamSchema,
    paramDescriptions: { branchId: 'Branch UUID.' },
    queryParamsSchema: listRoomsQuerySchema,
    responses: {
      '200': {
        description: 'Array of rooms belonging to the branch (`[]` if empty).',
        schemaRef: 'RoomDto',
        isArray: true,
        links: {
          updateRoom: {
            operationId: 'updateRoom',
            parameters: { id: '$response.body#/0/id' },
            description: 'Update a room in the branch.',
          },
        },
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Branch not found (`BRANCH_NOT_FOUND`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/branches/{branchId}/rooms',
    tag: 'Rooms (Optional)',
    operationId: 'createRoom',
    summary: 'Create an optional room inside a branch',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN`.',
      '`BRANCH_ADMIN` can only create rooms in their own branch.',
    ],
    relatedEndpoints: [
      'Prerequisite: Verify `branchId` via `GET /api/v1/branches/{id}` (`getBranchById`).',
      'Next step: Edit via `PATCH /api/v1/rooms/{id}` (`updateRoom`) or remove via `DELETE /api/v1/rooms/{id}` (`deleteRoom`).',
    ],
    sideEffects: ['Persists room record with unique `(branchId, name)` constraint.'],
    pathParamsSchema: branchIdParamSchema,
    paramDescriptions: { branchId: 'Branch UUID.' },
    requestBody: { schemaRef: 'CreateRoomInputDto' },
    responses: {
      '201': {
        description: 'Room created.',
        schemaRef: 'RoomDto',
        links: {
          updateRoom: {
            operationId: 'updateRoom',
            parameters: { id: '$response.body#/id' },
          },
          deleteRoom: {
            operationId: 'deleteRoom',
            parameters: { id: '$response.body#/id' },
          },
        },
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Branch not found (`BRANCH_NOT_FOUND`).',
        '409': 'Room name already exists in this branch (`ROOM_NAME_EXISTS`).',
      }),
    },
  },
  {
    method: 'patch',
    path: '/api/v1/rooms/{id}',
    tag: 'Rooms (Optional)',
    operationId: 'updateRoom',
    summary: 'Update branch room details',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).',
    ],
    relatedEndpoints: [
      'Prerequisite: Fetch room ID via `GET /api/v1/branches/{branchId}/rooms` (`listRoomsByBranch`).',
    ],
    sideEffects: ['Updates room metadata and capacity.'],
    pathParamsSchema: uuidParamSchema,
    paramDescriptions: { id: 'Room UUID.' },
    requestBody: { schemaRef: 'UpdateRoomInputDto' },
    responses: {
      '200': { description: 'Room updated.', schemaRef: 'RoomDto' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Room not found (`ROOM_NOT_FOUND`).',
        '409': 'Room name already exists in this branch (`ROOM_NAME_EXISTS`).',
      }),
    },
  },
  {
    method: 'delete',
    path: '/api/v1/rooms/{id}',
    tag: 'Rooms (Optional)',
    operationId: 'deleteRoom',
    summary: 'Delete an optional room',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (own branch).',
    ],
    relatedEndpoints: [
      'Prerequisite: List rooms via `GET /api/v1/branches/{branchId}/rooms` (`listRoomsByBranch`).',
    ],
    sideEffects: ['Permanently deletes room record if unreferenced by foreign keys.'],
    pathParamsSchema: uuidParamSchema,
    paramDescriptions: { id: 'Room UUID.' },
    responses: {
      '204': { description: 'Room deleted.' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Room not found (`ROOM_NOT_FOUND`).',
        '409': 'Room is referenced by existing records (`FOREIGN_KEY_VIOLATION`).',
      }),
    },
  },

  // ---------------------------------------------------------------------------
  // Users (Staff)
  // ---------------------------------------------------------------------------
  {
    method: 'get',
    path: '/api/v1/users',
    tag: 'Users (Staff)',
    operationId: 'listUsers',
    summary: 'List users and staff with pagination and filters',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, or `TEACHER`.',
      'Branch-scoped roles only view users within their own branch.',
    ],
    relatedEndpoints: [
      'Next step: Read full profile with `GET /api/v1/users/{id}` (`getUserById`).',
      'Related: To browse households/guardians, use `GET /api/v1/parents` (`listParents`).',
    ],
    sideEffects: ['Read-only; returns `data: []` when no users match filters.'],
    queryParamsSchema: listUsersQuerySchema,
    paramDescriptions: {
      branchId: 'Filter by branch UUID (global roles).',
      role: 'Filter by role.',
      isActive: 'Filter by active flag.',
      search: 'Search name, email, or WhatsApp phone.',
    },
    responses: {
      '200': {
        description: 'Paginated list of users.',
        schemaRef: 'PaginatedUsersResponseDto',
        links: {
          getUserById: {
            operationId: 'getUserById',
            parameters: { id: '$response.body#/data/0/id' },
          },
        },
      },
      ...stdErrors({ '400': VALIDATION_400, '401': AUTH_401, '403': ROLE_403 }),
    },
  },
  {
    method: 'get',
    path: '/api/v1/users/{id}',
    tag: 'Users (Staff)',
    operationId: 'getUserById',
    summary: 'Get user profile details by ID',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, or `TEACHER`.',
      'Branch-scoped roles are restricted to users in their own branch.',
    ],
    relatedEndpoints: [
      'Prerequisite: Discover IDs via `GET /api/v1/users` (`listUsers`).',
      'Next step: Modify user via `PATCH /api/v1/users/{id}` (`updateUser`).',
    ],
    sideEffects: ['Resolves presigned GET URL for `signatureImageUrl` when set.'],
    pathParamsSchema: uuidParamSchema,
    paramDescriptions: { id: 'User UUID.' },
    responses: {
      '200': {
        description: 'User profile record.',
        schemaRef: 'UserDto',
        links: {
          updateUser: {
            operationId: 'updateUser',
            parameters: { id: '$response.body#/id' },
          },
        },
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'User not found (`USER_NOT_FOUND`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/users',
    tag: 'Users (Staff)',
    operationId: 'createStaffUser',
    summary: 'Create a staff account',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN`.',
      'Role must be a staff role (`SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, or `TEACHER`). Creating bare `PARENT` users is rejected with `422`.',
      '`SUPER_ADMIN`/`OWNER` must have `branchId: null`; `BRANCH_ADMIN`/`TEACHER` require a valid `branchId`.',
    ],
    relatedEndpoints: [
      'For parent accounts: Use `POST /api/v1/parents` (`createParent`) (atomic Eager User Creation).',
      'Optional prerequisite: Upload teacher signature via `POST /api/v1/storage/upload` (`uploadStorageObject`).',
      'Next step: Assign `TEACHER` as `primaryTeacherId` in `POST /api/v1/students` (`createStudent`).',
    ],
    sideEffects: ['Persists staff user row; enforces email and phone uniqueness.'],
    requestBody: {
      schemaRef: 'CreateStaffUserInputDto',
    },
    responses: {
      '201': {
        description: 'Staff user created.',
        schemaRef: 'UserDto',
        links: {
          getUserById: {
            operationId: 'getUserById',
            parameters: { id: '$response.body#/id' },
          },
        },
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '409': 'Email or WhatsApp phone already registered (`USER_EMAIL_EXISTS` / `USER_PHONE_EXISTS`).',
        '422': 'Bare `PARENT` creation forbidden (`PARENT_CREATION_FORBIDDEN`) or invalid role/branch assignment (`INVALID_BRANCH_ASSIGNMENT`).',
      }),
    },
  },
  {
    method: 'patch',
    path: '/api/v1/users/{id}',
    tag: 'Users (Staff)',
    operationId: 'updateUser',
    summary: 'Update user profile, role, branch, or active status',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN`.',
      'Cannot demote or deactivate the last active `OWNER` or last active `SUPER_ADMIN`.',
    ],
    relatedEndpoints: [
      'Prerequisite: Fetch current record via `GET /api/v1/users/{id}` (`getUserById`).',
    ],
    sideEffects: [
      'Deactivating a user immediately invalidates their active session and ends any active impersonation targeting them.',
      'Writes `ROLE_CHANGED` audit log when role changes.',
    ],
    pathParamsSchema: uuidParamSchema,
    paramDescriptions: { id: 'User UUID to update.' },
    requestBody: { schemaRef: 'UpdateUserInputDto' },
    responses: {
      '200': { description: 'User updated.', schemaRef: 'UserDto' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'User not found (`USER_NOT_FOUND`).',
        '409': 'Email or WhatsApp phone conflict (`USER_EMAIL_EXISTS` / `USER_PHONE_EXISTS`).',
        '422': 'Violates last active `OWNER`/`SUPER_ADMIN` or role-branch assignment rule.',
      }),
    },
  },
];
