import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  accent?: 'default' | 'client' | 'team' | 'overdue';
  icon?: ReactNode;
  className?: string;
}

const accentBorders: Record<NonNullable<StatCardProps['accent']>, string> = {
  default: 'border-l-border-strong',
  client: 'border-l-wait-client-fg',
  team: 'border-l-wait-team-fg',
  overdue: 'border-l-overdue-rail',
};

export function StatCard({
  label,
  value,
  hint,
  accent = 'default',
  icon,
  className,
}: StatCardProps) {
  const isLongValue = String(value).length > 10;

  return (
    <div
      className={cn(
        'rounded-md border border-border border-l-2 bg-surface px-4 py-3.5',
        accentBorders[accent],
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium tracking-[0.04em] text-text-muted uppercase">
          {label}
        </span>
        {icon ? <span className="text-text-muted">{icon}</span> : null}
      </div>
      <div
        className={cn(
          'mt-1.5 font-serif font-normal leading-tight tracking-[-0.02em] text-text-primary tabular-nums',
          isLongValue ? 'text-[19px]' : 'text-[26px] leading-none',
        )}
      >
        {value}
      </div>
      {hint ? (
        <p className="mt-1.5 text-xs text-text-secondary">{hint}</p>
      ) : null}
    </div>
  );
}
