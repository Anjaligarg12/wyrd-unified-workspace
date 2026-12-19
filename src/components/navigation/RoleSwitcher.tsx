import { Shield, UserCog } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ROLE_ORDER, ROLES } from '@/config/roles';
import { MODULE_LIST } from '@/config/modules';
import { useRole } from '@/context/RoleContext';
import type { UserRole } from '@/types';
import { cn } from '@/utils/cn';
import { canAccessModule } from '@/utils/permissions';

export function RoleSwitcher() {
  const { role, setRole } = useRole();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSwitch = (nextRole: UserRole) => {
    if (nextRole === role) return;
    setRole(nextRole);

    const matchedModule = MODULE_LIST.find((mod) =>
      mod.route === '/'
        ? location.pathname === '/'
        : location.pathname.startsWith(mod.route),
    );
    if (matchedModule && !canAccessModule(nextRole, matchedModule.id)) {
      navigate(ROLES[nextRole].defaultRoute, { replace: true });
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between px-0.5">
        <span className="text-[11px] font-medium tracking-[0.04em] text-text-muted uppercase">
          Demo role
        </span>
        {role === 'editor' ? (
          <Shield className="h-3.5 w-3.5 text-wait-client-fg" aria-hidden="true" />
        ) : (
          <UserCog className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
        )}
      </div>
      <div
        role="group"
        aria-label="Switch demo workspace role"
        className="grid grid-cols-2 gap-1 rounded-sm border border-border bg-surface-subtle p-1"
      >
        {ROLE_ORDER.map((roleId) => {
          const def = ROLES[roleId];
          const isActive = role === roleId;
          return (
            <button
              key={roleId}
              type="button"
              onClick={() => handleSwitch(roleId)}
              aria-pressed={isActive}
              className={cn(
                'rounded-[4px] px-2 py-1.5 text-center text-xs font-medium transition-colors',
                isActive
                  ? 'bg-surface text-text-primary shadow-sm ring-1 ring-border'
                  : 'text-text-secondary hover:text-text-primary',
              )}
            >
              {def.label}
            </button>
          );
        })}
      </div>
      <p className="px-0.5 text-[10.5px] leading-snug text-text-muted">
        {role === 'editor'
          ? 'Home, Projects, Clients & Design System only.'
          : 'All 7 views (Admin).'}
        {' '}Frontend-only demo.
      </p>
    </div>
  );
}
