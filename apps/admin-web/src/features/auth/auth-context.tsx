import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  AuthCapabilities,
  AuthMeResponse,
  AuthUserSummary,
  ImpersonationSessionInfo,
  LoginWithPasswordInput,
  StartImpersonationInput,
  UserRole,
} from '@sakura/shared';
import { ApiClientError } from '@sakura/api-client';
import { sakuraApi } from '../../lib/api';
import { queryKeys } from '../../lib/query-keys';

export interface AuthContextValue {
  session: AuthMeResponse | null;
  realUser: AuthUserSummary | null;
  effectiveUser: AuthUserSummary | null;
  impersonation: ImpersonationSessionInfo | null;
  capabilities: AuthCapabilities;
  isLoading: boolean;
  isAuthenticated: boolean;
  loginWithPassword: (input: LoginWithPasswordInput) => Promise<AuthMeResponse>;
  logout: () => Promise<void>;
  startImpersonation: (input: StartImpersonationInput) => Promise<AuthMeResponse>;
  stopImpersonation: () => Promise<AuthMeResponse>;
  refreshSession: () => Promise<void>;
}

const EMPTY_CAPABILITIES: AuthCapabilities = {
  canImpersonate: false,
  allowedImpersonationRoles: [],
  impersonationBranchScoped: false,
  assignableStaffRoles: [],
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function getDefaultRouteForRole(role: UserRole): string {
  switch (role) {
    case 'SUPER_ADMIN':
    case 'OWNER':
    case 'BRANCH_ADMIN':
      return '/';
    case 'TEACHER':
      return '/teacher';
    case 'PARENT':
      return '/parent-portal';
  }
}

export function getParentsPwaUrl(): string | null {
  const configured =
    typeof import.meta !== 'undefined' ? import.meta.env?.VITE_PARENTS_PWA_URL?.trim() : undefined;
  return configured ? configured : null;
}

export function navigateToEffectiveRole(
  role: UserRole,
  navigate: (to: string, options?: { replace?: boolean }) => void,
): void {
  if (role === 'PARENT') {
    const parentsPwaUrl = getParentsPwaUrl();
    if (parentsPwaUrl) {
      window.location.href = parentsPwaUrl;
      return;
    }
  }
  navigate(getDefaultRouteForRole(role), { replace: true });
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  const meQuery = useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: async (): Promise<AuthMeResponse | null> => {
      try {
        return await sakuraApi.auth.me();
      } catch (err) {
        if (err instanceof ApiClientError && err.status === 401) {
          return null;
        }
        throw err;
      }
    },
    staleTime: 30_000,
    retry: false,
  });

  const applySessionAndPurgeTenantCache = useCallback(
    (nextSession: AuthMeResponse | null) => {
      // Cancel & remove ONLY non-auth queries so the active ['auth', 'me'] observer
      // stays attached and updates synchronously without leaving stale UI state.
      void queryClient.cancelQueries({
        predicate: (query) => query.queryKey[0] !== 'auth',
      });
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== 'auth',
      });
      queryClient.setQueryData(queryKeys.auth.me, nextSession);
    },
    [queryClient],
  );

  const loginWithPassword = useCallback(
    async (input: LoginWithPasswordInput): Promise<AuthMeResponse> => {
      const next = await sakuraApi.auth.loginWithPassword(input);
      applySessionAndPurgeTenantCache(next);
      return next;
    },
    [applySessionAndPurgeTenantCache],
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await sakuraApi.auth.logout();
    } finally {
      applySessionAndPurgeTenantCache(null);
    }
  }, [applySessionAndPurgeTenantCache]);

  const startImpersonation = useCallback(
    async (input: StartImpersonationInput): Promise<AuthMeResponse> => {
      const next = await sakuraApi.impersonation.start(input);
      applySessionAndPurgeTenantCache(next);
      return next;
    },
    [applySessionAndPurgeTenantCache],
  );

  const stopImpersonation = useCallback(async (): Promise<AuthMeResponse> => {
    const next = await sakuraApi.impersonation.stop();
    applySessionAndPurgeTenantCache(next);
    return next;
  }, [applySessionAndPurgeTenantCache]);

  const refreshSession = useCallback(async (): Promise<void> => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.auth.me });
  }, [queryClient]);

  const session = meQuery.data ?? null;

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      realUser: session?.realUser ?? null,
      effectiveUser: session?.effectiveUser ?? null,
      impersonation: session?.impersonation ?? null,
      capabilities: session?.capabilities ?? EMPTY_CAPABILITIES,
      isLoading: meQuery.isLoading,
      isAuthenticated: session !== null,
      loginWithPassword,
      logout,
      startImpersonation,
      stopImpersonation,
      refreshSession,
    }),
    [
      session,
      meQuery.isLoading,
      loginWithPassword,
      logout,
      startImpersonation,
      stopImpersonation,
      refreshSession,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>.');
  }
  return ctx;
}
