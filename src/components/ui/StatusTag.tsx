import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type StatusTagTone =
  | 'neutral'
  | 'accent'
  | 'blocked'
  | 'review'
  | 'progress'
  | 'done'
  | 'overdue'
  | 'client'
  | 'team';

export type StatusTagSize = 'sm' | 'md';

const toneClasses: Record<StatusTagTone, string> = {
  neutral: 'bg-todo-bg text-todo-fg border-todo-border',
  accent: 'bg-accent-soft text-accent border-border-strong',
  blocked: 'bg-blocked-bg text-blocked-fg border-blocked-border',
  review: 'bg-review-bg text-review-fg border-review-border',
  progress: 'bg-progress-bg text-progress-fg border-progress-border',
  done: 'bg-done-bg text-done-fg border-done-border',
  overdue: 'bg-overdue-bg text-overdue-fg border-blocked-border',
  client: 'bg-wait-client-bg text-wait-client-fg border-wait-client-border',
  team: 'bg-wait-team-bg text-wait-team-fg border-wait-team-border',
};

const dotClasses: Record<StatusTagTone, string> = {
  neutral: 'bg-todo-fg',
  accent: 'bg-accent',
  blocked: 'bg-blocked-fg',
  review: 'bg-review-fg',
  progress: 'bg-progress-fg',
  done: 'bg-done-fg',
  overdue: 'bg-overdue-rail',
  client: 'bg-wait-client-fg',
  team: 'bg-wait-team-fg',
};

const sizeClasses: Record<StatusTagSize, string> = {
  sm: 'px-2 py-0.5 text-[11px] leading-4 gap-1.5',
  md: 'px-2.5 py-1 text-xs leading-4 gap-1.5',
};

interface StatusTagProps {
  children: ReactNode;
  tone?: StatusTagTone;
  size?: StatusTagSize;
  dot?: boolean;
  icon?: ReactNode;
  className?: string;
}

export function StatusTag({
  children,
  tone = 'neutral',
  size = 'sm',
  dot = false,
  icon,
  className,
}: StatusTagProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-sm border font-medium tracking-[0.01em] whitespace-nowrap',
        toneClasses[tone],
        sizeClasses[size],
        className,
      )}
    >
      {icon ? (
        <span className="shrink-0" aria-hidden="true">
          {icon}
        </span>
      ) : dot ? (
        <span
          className={cn('h-1.5 w-1.5 rounded-full shrink-0', dotClasses[tone])}
          aria-hidden="true"
        />
      ) : null}
      <span>{children}</span>
    </span>
  );
}
