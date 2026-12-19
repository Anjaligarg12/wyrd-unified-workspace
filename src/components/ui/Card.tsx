import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type CardVariant = 'default' | 'subtle' | 'interactive' | 'accent';

const variantClasses: Record<CardVariant, string> = {
  default: 'border-border bg-surface',
  subtle: 'border-border bg-surface-subtle/60',
  interactive:
    'border-border bg-surface transition-colors duration-150 hover:border-border-strong hover:bg-surface-hover focus-within:border-accent/60',
  accent: 'border-border-strong border-l-4 border-l-accent bg-surface',
};

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  variant?: CardVariant;
  padded?: boolean;
}

export function Card({
  children,
  variant = 'default',
  className,
  padded = true,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-md border',
        variantClasses[variant],
        padded && 'p-5',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

interface CardHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function CardHeader({
  title,
  description,
  action,
  className,
}: CardHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-start justify-between gap-3 border-b border-border pb-3.5',
        className,
      )}
    >
      <div className="min-w-0">
        <h2 className="font-serif text-lg font-normal leading-tight text-text-primary">
          {title}
        </h2>
        {description ? (
          <p className="mt-0.5 text-xs text-text-muted">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

interface CardFooterProps {
  children: ReactNode;
  className?: string;
}

export function CardFooter({ children, className }: CardFooterProps) {
  return (
    <div
      className={cn(
        'mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-text-muted',
        className,
      )}
    >
      {children}
    </div>
  );
}
