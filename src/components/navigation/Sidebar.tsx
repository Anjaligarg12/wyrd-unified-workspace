import { X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { MODULE_LIST } from '@/config/modules';
import { useRole } from '@/context/RoleContext';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { cn } from '@/utils/cn';
import { RoleSwitcher } from './RoleSwitcher';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { canAccess } = useRole();

  const workspaceLinks = MODULE_LIST.filter(
    (item) => item.navGroup === 'workspace' && canAccess(item.id),
  );
  const moduleLinks = MODULE_LIST.filter(
    (item) => item.navGroup === 'modules' && canAccess(item.id),
  );
  const systemLinks = MODULE_LIST.filter(
    (item) => item.navGroup === 'system' && canAccess(item.id),
  );

  const renderGroup = (label: string, items: typeof MODULE_LIST) => {
    if (items.length === 0) return null;
    return (
      <div className="space-y-1">
        <p className="px-2.5 text-[10.5px] font-medium tracking-[0.08em] text-text-muted uppercase">
          {label}
        </p>
        <ul className="space-y-0.5">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <NavLink
                  to={item.route}
                  end={item.route === '/'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2.5 rounded-sm px-2.5 py-2 text-[13px] font-medium transition-colors',
                      isActive
                        ? 'bg-accent-soft text-accent'
                        : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary',
                    )
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </div>
    );
  };

  return (
    <>
      {/* Mobile drawer backdrop */}
      {open ? (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      ) : null}

      <aside
        aria-label="Workspace navigation"
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[248px] shrink-0 flex-col justify-between border-r border-border bg-sidebar transition-transform duration-200 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex flex-col gap-6 overflow-y-auto px-3.5 py-4">
          <div className="flex items-center justify-between px-1">
            <div className="flex flex-col">
              <span className="font-serif text-[22px] font-normal leading-none tracking-[-0.02em] text-text-primary">
                Wyrd
              </span>
              <span className="mt-1 text-[11px] font-medium tracking-[0.04em] text-text-muted">
                Five apps, one home
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-text-secondary hover:bg-surface-hover hover:text-text-primary lg:hidden"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <nav className="space-y-6" aria-label="Primary modules">
            {renderGroup('Workspace', workspaceLinks)}
            {renderGroup('Modules', moduleLinks)}
            {renderGroup('System', systemLinks)}
          </nav>
        </div>

        <div className="space-y-3 border-t border-border px-3.5 py-3.5">
          <RoleSwitcher />
          <ThemeToggle />
        </div>
      </aside>
    </>
  );
}
