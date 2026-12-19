import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { workspaceDataset } from '@/data';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  PageHeader,
} from '@/components/ui';
import { getLatestClientMessage } from '@/utils';

export function ClientsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Relationships module · Role: Lead & Editor"
        title="Clients"
        subtitle="Directory shell linked to projects, messages, invoices, sales, and hiring through stable client IDs."
        actions={
          <Badge tone="neutral">
            <span className="font-mono tabular-nums">
              {workspaceDataset.clients.length}
            </span>{' '}
            active clients
          </Badge>
        }
      />

      <Card>
        <CardHeader
          title="Client index & meeting prep routes"
          description="Select any client to inspect the cross-module meeting preparation route scaffold."
        />
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {workspaceDataset.clients.map((client) => {
            const latestMessage = getLatestClientMessage(
              workspaceDataset,
              client.id,
            );
            const healthTone =
              client.health === 'healthy'
                ? 'done'
                : client.health === 'attention'
                  ? 'progress'
                  : 'overdue';
            return (
              <div
                key={client.id}
                className="flex flex-col justify-between rounded-sm border border-border bg-surface-subtle/40 p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[11px] text-text-muted">
                        {client.code} · {client.tier}
                      </span>
                      <h3 className="mt-0.5 font-serif text-xl text-text-primary">
                        {client.name}
                      </h3>
                    </div>
                    <Badge tone={healthTone}>
                      {client.health.replace('_', ' ')}
                    </Badge>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                    {client.summary}
                  </p>
                  {latestMessage ? (
                    <p className="mt-3 rounded-sm border border-border bg-surface px-3 py-2 text-xs text-text-secondary">
                      <span className="font-medium text-text-primary">
                        Latest:
                      </span>{' '}
                      {latestMessage.preview}
                    </p>
                  ) : null}
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-[11px] text-text-muted">
                    {client.industry}
                  </span>
                  <Link to={`/clients/${client.id}/prep`}>
                    <Button variant="secondary" size="sm">
                      Meeting prep
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
