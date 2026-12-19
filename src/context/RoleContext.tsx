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
import { TEAM_MEMBERS } from '@/data/team';
import type { ModuleId, RoleDefinition, TeamMember, UserRole } from '@/types';
import { canAccessModule } from '@/utils/permissions';

const STORAGE_KEY = 'wyrd-role';

const ROLE_USER_IDS: Record<UserRole, string> = {
  admin: 'tm_anjali',
  editor: 'tm_kabir',
};

interface RoleContextValue {
  role: UserRole;
  roleConfig: RoleDefinition;
  currentUser: TeamMember;
  setRole: (next: UserRole) => void;
  canAccess: (moduleId: ModuleId) => boolean;
}

const RoleContext = createContext<RoleContextValue | undefined>(undefined);

function getInitialRole(): UserRole {
  if (typeof window === 'undefined') return DEFAULT_ROLE;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'admin' || saved === 'editor') return saved;
    if (saved === 'studio_lead') return 'admin';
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

  const currentUser = useMemo(() => {
    const targetId = ROLE_USER_IDS[role];
    return (
      TEAM_MEMBERS.find((member) => member.id === targetId) ?? TEAM_MEMBERS[0]
    );
  }, [role]);

  const value = useMemo(
    () => ({
      role,
      roleConfig: ROLES[role],
      currentUser,
      setRole,
      canAccess,
    }),
    [role, currentUser, setRole, canAccess],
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
