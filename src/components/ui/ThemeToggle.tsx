import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/utils/cn';

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export function ThemeToggle({ compact = false, className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  if (compact) {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        aria-pressed={isDark}
        className={cn(
          'inline-flex h-9 w-9 items-center justify-center rounded-sm border border-border bg-surface text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary',
          className,
        )}
      >
        {isDark ? (
          <Sun className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to Warm Editorial Studio light theme' : 'Switch to Studio Obsidian dark theme'}
      aria-pressed={isDark}
      className={cn(
        'flex w-full items-center justify-between rounded-sm border border-border bg-surface px-3 py-2 text-left transition-colors hover:border-border-strong hover:bg-surface-hover',
        className,
      )}
    >
      <span className="flex flex-col">
        <span className="text-[11px] font-medium tracking-[0.04em] text-text-muted uppercase">
          Appearance
        </span>
        <span className="text-[12.5px] font-medium text-text-primary">
          {isDark ? 'Studio Obsidian' : 'Warm Editorial'}
        </span>
      </span>
      <span className="flex h-7 w-7 items-center justify-center rounded-sm bg-surface-subtle text-accent">
        {isDark ? (
          <Moon className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Sun className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </span>
    </button>
  );
}
