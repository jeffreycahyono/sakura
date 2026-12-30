import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import type { UserRole } from '@sakura/shared';
import { Skeleton } from '@sakura/ui';
import { getDefaultRouteForRole, useAuth } from './auth-context';

export interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: readonly UserRole[];
  disallowImpersonation?: boolean;
}

export function ProtectedRoute({
  children,
  allowedRoles,
  disallowImpersonation = false,
}: ProtectedRouteProps) {
  const { isLoading, isAuthenticated, effectiveUser, impersonation } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="space-y-4 p-6" aria-label="Memeriksa sesi masuk">
        <Skeleton className="h-10 w-56" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!isAuthenticated || !effectiveUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (disallowImpersonation && impersonation) {
    return <Navigate to={getDefaultRouteForRole(effectiveUser.role)} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(effectiveUser.role)) {
    return <Navigate to={getDefaultRouteForRole(effectiveUser.role)} replace />;
  }

  return <>{children}</>;
}
