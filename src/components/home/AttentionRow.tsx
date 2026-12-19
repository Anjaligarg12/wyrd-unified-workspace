import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MODULES } from '@/config/modules';
import type { UnifiedAttentionItem } from '@/types';
import {
  BallInCourtBadge,
  StatusTag,
  TableCell,
  TableRow,
  type StatusTagTone,
  type TableRowTone,
} from '@/components/ui';
import { formatShortDate } from '@/utils';

function getRowTone(item: UnifiedAttentionItem): TableRowTone {
  if (item.isOverdue) return 'overdue';
  if (item.isDueToday) return 'today';
  if (item.ballInCourt === 'client') return 'client';
  if (item.ballInCourt === 'team') return 'team';
  return 'default';
}

function getStatusTone(item: UnifiedAttentionItem): StatusTagTone {
  if (item.isOverdue) return 'overdue';
  const normalized = item.statusLabel.toLowerCase();
  if (normalized.includes('blocked')) return 'blocked';
  if (normalized.includes('review') || normalized.includes('offer')) return 'review';
  if (normalized.includes('reply') || normalized.includes('unread')) return 'accent';
  if (normalized.includes('soon')) return 'progress';
  if (normalized.includes('interview') || normalized.includes('negotiation')) return 'progress';
  return 'neutral';
}

interface AttentionRowProps {
  item: UnifiedAttentionItem;
}

export function AttentionTableRow({ item }: AttentionRowProps) {
  const mod = MODULES[item.module];
  const Icon = mod.icon;

  return (
    <TableRow tone={getRowTone(item)}>
      <TableCell className="min-w-[260px] max-w-[380px]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {item.code ? (
              <span className="font-mono text-[11px] text-text-muted">
                {item.code}
              </span>
            ) : null}
            <Link
              to={item.route}
              className="font-medium text-text-primary transition-colors hover:text-accent hover:underline underline-offset-2"
            >
              {item.title}
            </Link>
          </div>
          <p className="text-xs leading-snug text-text-secondary">
            <span className="font-medium text-text-muted">Next:</span>{' '}
            {item.nextAction}
          </p>
        </div>
      </TableCell>

      <TableCell className="whitespace-nowrap">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-text-primary">
            <Icon className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
            {mod.label}
          </span>
          {item.clientName ? (
            <p className="text-[11.5px] text-text-muted">{item.clientName}</p>
          ) : null}
        </div>
      </TableCell>

      <TableCell className="whitespace-nowrap">
        <div className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-border bg-surface-subtle font-mono text-[10px] font-medium text-text-secondary"
          >
            {item.ownerInitials}
          </span>
          <span className="text-xs text-text-secondary">{item.ownerName}</span>
        </div>
      </TableCell>

      <TableCell>
        <BallInCourtBadge value={item.ballInCourt} compact />
      </TableCell>

      <TableCell className="whitespace-nowrap">
        <div className="space-y-0.5">
          <p
            className={`font-mono text-xs tabular-nums ${
              item.isOverdue
                ? 'font-medium text-overdue-fg'
                : item.isDueToday
                  ? 'font-medium text-accent'
                  : 'text-text-secondary'
            }`}
          >
            {item.metaLabel}
          </p>
          <p className="font-mono text-[10.5px] text-text-muted tabular-nums">
            {formatShortDate(item.dueDate)}
          </p>
        </div>
      </TableCell>

      <TableCell>
        <StatusTag tone={getStatusTone(item)} dot>
          {item.statusLabel}
        </StatusTag>
      </TableCell>

      <TableCell className="pr-0 text-right whitespace-nowrap">
        <Link
          to={item.route}
          aria-label={`Open ${item.title} in ${mod.label}`}
          className="inline-flex items-center gap-1 rounded-sm border border-transparent px-2 py-1 text-xs font-medium text-accent transition-colors hover:border-border hover:bg-surface-subtle"
        >
          Open
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </Link>
      </TableCell>
    </TableRow>
  );
}

export function AttentionMobileCard({ item }: AttentionRowProps) {
  const mod = MODULES[item.module];
  const Icon = mod.icon;

  const railClass = item.isOverdue
    ? 'border-l-overdue-rail'
    : item.isDueToday
      ? 'border-l-accent'
      : item.ballInCourt === 'client'
        ? 'border-l-wait-client-fg'
        : 'border-l-wait-team-fg';

  return (
    <article
      className={`rounded-sm border border-border border-l-[3px] bg-surface p-3.5 ${railClass}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-text-muted uppercase tracking-[0.04em]">
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          {mod.label}
          {item.code ? <span className="font-mono">· {item.code}</span> : null}
        </span>
        <span
          className={`font-mono text-[11px] tabular-nums ${
            item.isOverdue
              ? 'font-medium text-overdue-fg'
              : item.isDueToday
                ? 'font-medium text-accent'
                : 'text-text-muted'
          }`}
        >
          {item.metaLabel} · {formatShortDate(item.dueDate)}
        </span>
      </div>

      <Link
        to={item.route}
        className="mt-1.5 block text-[13.5px] font-medium leading-snug text-text-primary hover:text-accent"
      >
        {item.title}
      </Link>

      <p className="mt-1 text-xs text-text-secondary">
        <span className="font-medium text-text-muted">Next:</span>{' '}
        {item.nextAction}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <BallInCourtBadge value={item.ballInCourt} compact />
        <StatusTag tone={getStatusTone(item)} dot>
          {item.statusLabel}
        </StatusTag>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5 text-xs">
        <span className="text-text-muted">
          {item.ownerName}
          {item.clientName ? ` · ${item.clientName}` : ''}
        </span>
        <Link
          to={item.route}
          className="inline-flex items-center gap-1 font-medium text-accent"
        >
          Open
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
