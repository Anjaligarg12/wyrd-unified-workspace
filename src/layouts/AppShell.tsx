import { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import { Outlet, useLocation } from 'react-router-dom';
import { MODULE_LIST } from '@/config/modules';
import { useRole } from '@/context/RoleContext';
import { Sidebar } from '@/components/navigation/Sidebar';
import { StatusTag } from '@/components/ui/StatusTag';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { role, roleConfig } = useRole();

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [sidebarOpen]);

  const activeModule = MODULE_LIST.find((mod) =>
    mod.route === '/'
      ? location.pathname === '/'
      : location.pathname.startsWith(mod.route),
  );

  return (
    <div className="flex min-h-screen w-full flex-col bg-canvas text-text-primary lg:flex-row">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      {/* Mobile sticky top bar */}
      <header
        aria-label="Mobile workspace bar"
        className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-border bg-sidebar/95 px-3 backdrop-blur-sm lg:hidden"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
            aria-controls="workspace-sidebar"
            aria-expanded={sidebarOpen}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-border bg-surface text-text-primary"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="font-serif text-lg leading-none text-text-primary">
              Wyrd
            </span>
            <span className="truncate text-xs font-medium text-text-muted">
              {activeModule?.label ?? 'Workspace'}
            </span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <StatusTag tone={role === 'editor' ? 'client' : 'accent'}>
            {roleConfig.shortLabel}
          </StatusTag>
          <ThemeToggle compact />
        </div>
      </header>

      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main
        id="main-content"
        tabIndex={-1}
        className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8 focus-visible:outline-none"
      >
        <div className="mx-auto w-full max-w-[1280px]">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
