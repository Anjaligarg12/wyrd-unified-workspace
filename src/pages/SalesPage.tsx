import { TrendingUp } from 'lucide-react';
import { workspaceDataset } from '@/data';
import {
  Badge,
  BallInCourtBadge,
  Card,
  CardHeader,
  EmptyState,
  PageHeader,
} from '@/components/ui';
import { formatCurrency } from '@/utils';

export function SalesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Pipeline module · Studio Lead only"
        title="Sales"
        subtitle="Foundation shell connecting retainer renewals, account expansions, and new client proposals."
        actions={
          <Badge tone="neutral">
            <span className="font-mono tabular-nums">
              {workspaceDataset.sales.length}
            </span>{' '}
            opportunities
          </Badge>
        }
      />

      <Card>
        <CardHeader
          title="Linked pipeline records"
          description="Existing client renewals and expansions map back to clientId."
        />
        <ul className="mt-3 divide-y divide-border text-[13px]">
          {workspaceDataset.sales.map((opp) => (
            <li
              key={opp.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <div className="min-w-0">
                <p className="font-medium text-text-primary">{opp.title}</p>
                <p className="text-xs text-text-muted">
                  <span className="font-mono">{opp.code}</span> ·{' '}
                  {opp.prospectName} · {opp.type} ·{' '}
                  <span className="font-mono tabular-nums">
                    {opp.probabilityPercent}%
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-text-primary tabular-nums">
                  {formatCurrency(opp.estimatedValue, opp.currency)}
                </span>
                <BallInCourtBadge value={opp.ballInCourt} compact />
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <EmptyState
        icon={TrendingUp}
        title="Pipeline stages & forecasts arrive in Milestone 3"
        description="Weighted pipeline metrics, follow-up queues, and stage progression controls will build on this structure."
      />
    </div>
  );
}
