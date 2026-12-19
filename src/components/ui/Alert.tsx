import type { ReactNode } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export type AlertTone = 'info' | 'accent' | 'warning' | 'danger' | 'success';

const toneClasses: Record<AlertTone, string> = {
  info: 'border-todo-border bg-todo-bg/70 text-todo-fg border-l-todo-fg',
  accent: 'border-wait-client-border bg-wait-client-bg/70 text-wait-client-fg border-l-wait-client-fg',
  warning: 'border-wait-team-border bg-wait-team-bg/80 text-wait-team-fg border-l-wait-team-fg',
  danger: 'border-blocked-border bg-overdue-bg text-overdue-fg border-l-overdue-rail',
  success: 'border-done-border bg-done-bg text-done-fg border-l-done-fg',
};

const toneIcons: Record<AlertTone, typeof Info> = {
  info: Info,
  accent: Info,
  warning: AlertTriangle,
  danger: AlertCircle,
  success: CheckCircle2,
};

interface AlertProps {
  tone?: AlertTone;
  title?: string;
  children: ReactNode;
  action?: ReactNode;
  onDismiss?: () => void;
  className?: string;
}

export function Alert({
  tone = 'info',
  title,
  children,
  action,
  onDismiss,
  className,
}: AlertProps) {
  const Icon = toneIcons[tone];
  const role = tone === 'danger' || tone === 'warning' ? 'alert' : 'status';

  return (
    <div
      role={role}
      className={cn(
        'flex items-start gap-3 rounded-sm border border-l-[3px] px-3.5 py-3 text-[13px]',
        toneClasses[tone],
        className,
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-0.5">
        {title ? (
          <p className="font-medium leading-snug text-text-primary">{title}</p>
        ) : null}
        <div className="text-[12.5px] leading-relaxed text-text-secondary">
          {children}
        </div>
        {action ? <div className="pt-2">{action}</div> : null}
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss alert"
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-sm text-text-muted transition-colors hover:bg-surface/60 hover:text-text-primary"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
