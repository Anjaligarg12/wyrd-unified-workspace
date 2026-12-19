import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  compact?: boolean;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  compact = false,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-md border border-dashed border-border-strong bg-surface-subtle/60 text-center',
        compact ? 'px-5 py-7' : 'px-6 py-12',
        className,
      )}
    >
      {Icon ? (
        <div
          className={cn(
            'mb-3 flex items-center justify-center rounded-full border border-border bg-surface text-text-muted',
            compact ? 'h-9 w-9' : 'h-10 w-10',
          )}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </div>
      ) : null}
      <h3
        className={cn(
          'font-serif font-normal text-text-primary',
          compact ? 'text-base' : 'text-lg',
        )}
      >
        {title}
      </h3>
      <p
        className={cn(
          'mt-1 max-w-md text-text-secondary',
          compact ? 'text-xs' : 'text-[13px]',
        )}
      >
        {description}
      </p>
      {action ? (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {action}
        </div>
      ) : null}
    </div>
  );
}
