export const queryKeys = {
  auth: {
    me: ['auth', 'me'] as const,
    publicConfig: ['auth', 'publicConfig'] as const,
  },
  parents: {
    me: ['parents', 'me'] as const,
  },
  push: {
    vapid: ['push', 'vapid'] as const,
    status: ['push', 'status'] as const,
  },
} as const;
