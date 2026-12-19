import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MODULES } from '@/config/modules';
import type { BusinessModuleId, ModuleAttentionSummary } from '@/types';
import { Card, CardHeader, StatusTag } from '@/components/ui';

interface ModuleSummaryLedgerProps {
  summaries: ModuleAttentionSummary[];
  onFilterModule: (moduleId: BusinessModuleId) => void;
}

export function ModuleSummaryLedger({
  summaries,
  onFilterModule,
}: ModuleSummaryLedgerProps) {
  return (
    <Card>
      <CardHeader
        title="Module summaries"
        description="Live rollup across accessible modules, derived directly from underlying records."
      />
      <ul className="mt-2 divide-y divide-border">
        {summaries.map((summary) => {
          const mod = MODULES[summary.module];
          const Icon = mod.icon;
          return (
            <li
              key={summary.module}
              className="flex flex-col gap-2.5 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-border bg-surface-subtle text-accent">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={summary.route}
                      className="font-serif text-[17px] leading-tight text-text-primary transition-colors hover:text-accent"
                    >
                      {summary.label}
                    </Link>
                    {summary.overdueCount > 0 ? (
                      <StatusTag tone="overdue">
                        {summary.overdueCount} overdue
                      </StatusTag>
                    ) : null}
                  </div>
                  <p className="mt-0.5 text-xs text-text-muted">
                    {summary.primaryMetric} · {summary.secondaryMetric}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums text-text-secondary">
                  <span className="text-wait-team-fg">
                    {summary.waitingOnTeamCount} team
                  </span>
                  <span className="text-border-strong" aria-hidden="true">
                    /
                  </span>
                  <span className="text-wait-client-fg">
                    {summary.waitingOnClientCount} client
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onFilterModule(summary.module)}
                    className="rounded-sm border border-border bg-surface px-2.5 py-1 text-xs font-medium text-text-secondary transition-colors hover:border-border-strong hover:bg-surface-hover hover:text-text-primary"
                  >
                    Filter ({summary.attentionCount})
                  </button>
                  <Link
                    to={summary.route}
                    aria-label={`Open ${summary.label}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-text-muted transition-colors hover:bg-surface-subtle hover:text-accent"
                  >
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
