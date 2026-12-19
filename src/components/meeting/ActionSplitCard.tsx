import { ArrowRight, UserCheck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MODULES } from '@/config/modules';
import type { PrepActionItem } from '@/utils/meetingPrep';
import { Card, CardHeader, EmptyState, StatusTag } from '@/components/ui';

interface ActionSplitColumnProps {
  variant: 'client' | 'team';
  items: PrepActionItem[];
}

export function ActionSplitColumn({ variant, items }: ActionSplitColumnProps) {
  const isClient = variant === 'client';
  const Icon = isClient ? UserCheck : Users;

  const borderAccent = isClient
    ? 'border-t-2 border-t-wait-client-fg'
    : 'border-t-2 border-t-wait-team-fg';
  const badgeTone = isClient ? 'client' : 'team';

  return (
    <Card className={borderAccent} padded={false}>
      <div className="px-4 py-3.5">
        <CardHeader
          className="pb-2.5"
          title={isClient ? 'Waiting on client' : 'Waiting on our team'}
          description={
            isClient
              ? 'Pending approvals, feedback, assets, payments, or responses.'
              : 'Internal deliverables, replies, revisions, and follow-up actions.'
          }
          action={
            <StatusTag tone={badgeTone} icon={<Icon className="h-3 w-3" />}>
              <span className="font-mono tabular-nums">{items.length}</span>
            </StatusTag>
          }
        />

        {items.length > 0 ? (
          <ul className="mt-2 divide-y divide-border">
            {items.map((item) => {
              const mod = MODULES[item.module];
              const ModIcon = mod.icon;
              const isHashLink = item.route.startsWith('#');
              return (
                <li key={item.id} className="py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 font-medium tracking-[0.04em] text-text-muted uppercase">
                      <ModIcon className="h-3 w-3" aria-hidden="true" />
                      {mod.label}
                      <span className="font-mono">· {item.code}</span>
                    </span>
                    {item.deadlineLabel ? (
                      <span
                        className={`font-mono tabular-nums ${
                          item.isOverdue
                            ? 'font-medium text-overdue-fg'
                            : item.isDueToday
                              ? 'font-medium text-accent'
                              : 'text-text-muted'
                        }`}
                      >
                        {item.deadlineLabel}
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-1 text-[13.5px] font-medium leading-snug text-text-primary">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">
                    {item.detail}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusTag tone={item.statusTone} dot>
                        {item.statusLabel}
                      </StatusTag>
                      <span className="text-[11.5px] text-text-muted">
                        Owner: {item.ownerName}
                      </span>
                    </div>

                    {isHashLink ? (
                      <a
                        href={item.route}
                        className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline underline-offset-2"
                      >
                        View message
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link
                        to={item.route}
                        className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline underline-offset-2"
                      >
                        Open source
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="py-4">
            <EmptyState
              compact
              icon={Icon}
              title={
                isClient
                  ? 'Nothing pending from client'
                  : 'No open team actions'
              }
              description={
                isClient
                  ? 'No approvals, assets, or payments are currently waiting on this client.'
                  : 'All permitted deliverables and follow-ups are clear for our team.'
              }
            />
          </div>
        )}
      </div>
    </Card>
  );
}
