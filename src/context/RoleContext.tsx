import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_ROLE, ROLES } from '@/config/roles';
import type { ModuleId, RoleDefinition, UserRole } from '@/types';
import { canAccessModule } from '@/utils/permissions';

const STORAGE_KEY = 'wyrd-role';

interface RoleContextValue {
  role: UserRole;
  roleConfig: RoleDefinition;
  setRole: (next: UserRole) => void;
  canAccess: (moduleId: ModuleId) => boolean;
}

const RoleContext = createContext<RoleContextValue | undefined>(undefined);

function getInitialRole(): UserRole {
  if (typeof window === 'undefined') return DEFAULT_ROLE;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'studio_lead' || saved === 'editor') return saved;
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_ROLE;
}

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<UserRole>(getInitialRole);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, role);
    } catch {
      // Ignore storage errors
    }
  }, [role]);

  const setRole = useCallback((next: UserRole) => {
    setRoleState(next);
  }, []);

  const canAccess = useCallback(
    (moduleId: ModuleId) => canAccessModule(role, moduleId),
    [role],
  );

  const value = useMemo(
    () => ({
      role,
      roleConfig: ROLES[role],
      setRole,
      canAccess,
    }),
    [role, setRole, canAccess],
  );

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRole(): RoleContextValue {
  const ctx = useContext(RoleContext);
  if (!ctx) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return ctx;
}
