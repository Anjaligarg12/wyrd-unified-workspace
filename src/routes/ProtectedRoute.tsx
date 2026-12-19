import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { MODULES } from '@/config/modules';
import { useRole } from '@/context/RoleContext';
import { AccessRestricted } from '@/components/feedback/AccessRestricted';
import type { ModuleId } from '@/types';

interface ProtectedRouteProps {
  moduleId: ModuleId;
  children: ReactNode;
  redirectOnDeny?: boolean;
}

export function ProtectedRoute({
  moduleId,
  children,
  redirectOnDeny = false,
}: ProtectedRouteProps) {
  const { canAccess, roleConfig } = useRole();

  if (!canAccess(moduleId)) {
    if (redirectOnDeny) {
      return <Navigate to={roleConfig.defaultRoute} replace />;
    }
    return <AccessRestricted moduleName={MODULES[moduleId].label} />;
  }

  return <>{children}</>;
}
