import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type BadgeTone =
  | 'neutral'
  | 'accent'
  | 'blocked'
  | 'review'
  | 'progress'
  | 'done'
  | 'overdue';

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-todo-bg text-todo-fg border-todo-border',
  accent: 'bg-accent-soft text-accent border-border-strong',
  blocked: 'bg-blocked-bg text-blocked-fg border-blocked-border',
  review: 'bg-review-bg text-review-fg border-review-border',
  progress: 'bg-progress-bg text-progress-fg border-progress-border',
  done: 'bg-done-bg text-done-fg border-done-border',
  overdue: 'bg-overdue-bg text-overdue-fg border-blocked-border',
};

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export function Badge({ children, tone = 'neutral', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-[11px] font-medium leading-4 tracking-[0.01em] whitespace-nowrap',
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
