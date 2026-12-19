import type {
  HTMLAttributes,
  KeyboardEvent,
  ReactNode,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from 'react';
import { cn } from '@/utils/cn';

interface TableContainerProps {
  children: ReactNode;
  className?: string;
}

export function TableContainer({ children, className }: TableContainerProps) {
  return (
    <div className={cn('w-full overflow-x-auto', className)}>
      <table className="w-full min-w-[600px] border-collapse text-left text-[13px]">
        {children}
      </table>
    </div>
  );
}

export function TableHead({ children }: { children: ReactNode }) {
  return (
    <thead>
      <tr className="border-b border-border text-[11px] font-medium tracking-[0.04em] text-text-muted uppercase">
        {children}
      </tr>
    </thead>
  );
}

export function TableHeaderCell({
  className,
  ...props
}: ThHTMLAttributes<HTMLTableCellElement>) {
  return <th scope="col" className={cn('py-2.5 pr-4 font-medium', className)} {...props} />;
}

export function TableBody({ children }: { children: ReactNode }) {
  return <tbody className="divide-y divide-border">{children}</tbody>;
}

export type TableRowTone = 'default' | 'overdue' | 'today' | 'client' | 'team';

const rowToneClasses: Record<TableRowTone, string> = {
  default: 'border-l-2 border-l-transparent',
  overdue: 'border-l-2 border-l-overdue-rail',
  today: 'border-l-2 border-l-accent',
  client: 'border-l-2 border-l-wait-client-fg',
  team: 'border-l-2 border-l-wait-team-fg',
};

interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  selected?: boolean;
  interactive?: boolean;
  disabled?: boolean;
  tone?: TableRowTone;
  onActivate?: () => void;
}

export function TableRow({
  selected = false,
  interactive = false,
  disabled = false,
  tone = 'default',
  onActivate,
  onClick,
  onKeyDown,
  className,
  children,
  ...props
}: TableRowProps) {
  const isClickable = (interactive || Boolean(onActivate)) && !disabled;

  const handleKeyDown = (event: KeyboardEvent<HTMLTableRowElement>) => {
    onKeyDown?.(event);
    if (!isClickable) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onActivate?.();
    }
  };

  return (
    <tr
      tabIndex={isClickable ? 0 : undefined}
      aria-selected={selected || undefined}
      aria-disabled={disabled || undefined}
      onClick={(event) => {
        if (disabled) return;
        onClick?.(event);
        onActivate?.();
      }}
      onKeyDown={handleKeyDown}
      className={cn(
        'transition-colors duration-150',
        rowToneClasses[tone],
        selected
          ? 'bg-accent-soft/65'
          : isClickable
            ? 'cursor-pointer hover:bg-surface-hover'
            : 'hover:bg-surface-hover/60',
        isClickable && 'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent',
        disabled && 'cursor-not-allowed opacity-55 hover:bg-transparent',
        className,
      )}
      {...props}
    >
      {children}
    </tr>
  );
}

export function TableCell({
  className,
  ...props
}: TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={cn('py-3 pr-4 align-middle', className)} {...props} />;
}
