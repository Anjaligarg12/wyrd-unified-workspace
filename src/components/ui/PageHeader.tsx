import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';
import { Breadcrumbs, type BreadcrumbItem } from './Breadcrumbs';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  breadcrumbs,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        'flex flex-col gap-3 border-b border-border pb-5',
        className,
      )}
    >
      {breadcrumbs && breadcrumbs.length > 0 ? (
        <Breadcrumbs items={breadcrumbs} />
      ) : null}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-medium tracking-[0.08em] text-text-muted uppercase">
            {eyebrow}
          </p>
          <h1 className="mt-1 font-serif text-[clamp(1.75rem,2.4vw,2.25rem)] font-normal leading-[1.12] tracking-[-0.02em] text-text-primary">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-text-secondary">
              {subtitle}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {actions}
          </div>
        ) : null}
      </div>
    </header>
  );
}
