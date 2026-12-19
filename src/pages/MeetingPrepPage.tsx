import { ArrowLeft, Lock, MessageSquareText } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useRole } from '@/context/RoleContext';
import { workspaceDataset } from '@/data';
import {
  Badge,
  BallInCourtBadge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  PageHeader,
} from '@/components/ui';
import {
  formatDateTime,
  formatRelativeTimestamp,
  getClientMeetingBundle,
} from '@/utils';

export function MeetingPrepPage() {
  const { clientId } = useParams();
  const { canAccess } = useRole();

  const targetId = clientId ?? workspaceDataset.clients[0]?.id ?? '';
  const bundle = getClientMeetingBundle(workspaceDataset, targetId);

  if (!bundle) {
    return (
      <EmptyState
        title="Client not found"
        description="The requested client ID does not match a record in the workspace dataset."
        action={
          <Link to="/clients">
            <Button variant="secondary">Back to Clients</Button>
          </Link>
        }
      />
    );
  }

  const canViewFinance = canAccess('finance');
  const canViewSales = canAccess('sales');
  const canViewHiring = canAccess('hiring');

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Link
          to="/clients"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Clients
        </Link>
        <div className="flex items-center gap-2">
          <BallInCourtBadge value="client" compact />
          <span className="font-mono text-xs text-text-muted tabular-nums">
            {bundle.waitingOnClientCount}
          </span>
          <BallInCourtBadge value="team" compact />
          <span className="font-mono text-xs text-text-muted tabular-nums">
            {bundle.waitingOnTeamCount}
          </span>
        </div>
      </div>

      <PageHeader
        eyebrow={`Meeting prep · ${bundle.client.code}`}
        title={bundle.client.name}
        subtitle={
          bundle.client.nextMeetingTitle && bundle.client.nextMeetingAt
            ? `${bundle.client.nextMeetingTitle} · ${formatDateTime(bundle.client.nextMeetingAt)}`
            : bundle.client.summary
        }
      />

      {/* Latest client message anchored above the fold on standard laptops */}
      {bundle.latestMessage ? (
        <section
          aria-label="Latest client message"
          className="rounded-md border border-border-strong border-l-4 border-l-accent bg-surface p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MessageSquareText
                className="h-4 w-4 text-accent"
                aria-hidden="true"
              />
              <span className="text-[11px] font-medium tracking-[0.06em] text-text-muted uppercase">
                Latest client message · {bundle.latestMessage.channel.replace('_', ' ')}
              </span>
              {bundle.latestMessage.unread ? (
                <Badge tone="accent">Unread</Badge>
              ) : null}
            </div>
            <span className="font-mono text-xs text-text-muted tabular-nums">
              {formatRelativeTimestamp(
                bundle.latestMessage.sentAt,
                workspaceDataset.referenceDate,
              )}
            </span>
          </div>
          <p className="mt-2 font-serif text-lg leading-snug text-text-primary">
            {bundle.latestMessage.subject}
          </p>
          <p className="mt-1 text-[13.5px] leading-relaxed text-text-secondary">
            {bundle.latestMessage.body}
          </p>
          <p className="mt-2 text-xs text-text-muted">
            {bundle.latestMessage.senderName} — {bundle.latestMessage.senderRole}
          </p>
        </section>
      ) : null}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader
            title="Linked Projects"
            description={`${bundle.projects.length} project records tied to ${bundle.client.id}`}
          />
          <ul className="mt-3 divide-y divide-border text-[13px]">
            {bundle.projects.map((project) => (
              <li
                key={project.id}
                className="flex items-center justify-between gap-2 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-text-primary">
                    {project.title}
                  </p>
                  <p className="font-mono text-[11px] text-text-muted">
                    {project.code} · {project.status.replace('_', ' ')}
                  </p>
                </div>
                <BallInCourtBadge value={project.ballInCourt} compact />
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader
            title="Cross-module context"
            description="Finance, Sales, and Hiring slices respect active role permissions."
          />
          {canViewFinance || canViewSales || canViewHiring ? (
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-sm border border-border bg-surface-subtle p-3">
                <p className="text-[11px] text-text-muted uppercase">Invoices</p>
                <p className="mt-1 font-serif text-xl text-text-primary tabular-nums">
                  {bundle.invoices.length}
                </p>
              </div>
              <div className="rounded-sm border border-border bg-surface-subtle p-3">
                <p className="text-[11px] text-text-muted uppercase">Sales</p>
                <p className="mt-1 font-serif text-xl text-text-primary tabular-nums">
                  {bundle.sales.length}
                </p>
              </div>
              <div className="rounded-sm border border-border bg-surface-subtle p-3">
                <p className="text-[11px] text-text-muted uppercase">Hiring</p>
                <p className="mt-1 font-serif text-xl text-text-primary tabular-nums">
                  {bundle.hiring.length}
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-3 flex items-center gap-2.5 rounded-sm border border-wait-client-border bg-wait-client-bg p-3 text-xs text-wait-client-fg">
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Finance, Sales, and Hiring details are hidden under the restricted
                Editor role.
              </span>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
