import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  AuthMeResponse,
  AuthUserSummary,
  ImpersonationSessionInfo,
} from '@sakura/shared';
import { ApiClientError } from '@sakura/api-client';
import { sakuraApi } from '../../lib/api';
import { queryKeys } from '../../lib/query-keys';

export interface AuthContextValue {
  session: AuthMeResponse | null;
  realUser: AuthUserSummary | null;
  effectiveUser: AuthUserSummary | null;
  impersonation: ImpersonationSessionInfo | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  logout: () => Promise<void>;
  stopImpersonation: () => Promise<AuthMeResponse>;
  applySession: (next: AuthMeResponse | null) => void;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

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

  const applySession = useCallback(
    (nextSession: AuthMeResponse | null) => {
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

  const logout = useCallback(async () => {
    try {
      await sakuraApi.auth.logout();
    } finally {
      applySession(null);
    }
  }, [applySession]);

  const stopImpersonation = useCallback(async () => {
    const restored = await sakuraApi.impersonation.stop();
    applySession(restored);
    return restored;
  }, [applySession]);

  const refreshSession = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.auth.me });
  }, [queryClient]);

  const session = meQuery.data ?? null;

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      realUser: session?.realUser ?? null,
      effectiveUser: session?.effectiveUser ?? null,
      impersonation: session?.impersonation ?? null,
      isLoading: meQuery.isLoading,
      isAuthenticated: session !== null,
      logout,
      stopImpersonation,
      applySession,
      refreshSession,
    }),
    [session, meQuery.isLoading, logout, stopImpersonation, applySession, refreshSession],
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
