import { useMemo, useState } from 'react';
import {
  ArrowRight,
  MessageSquareText,
  Search,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useRole } from '@/context/RoleContext';
import { workspaceDataset } from '@/data';
import type { Client, ClientHealth, ClientTier } from '@/types';
import {
  BallInCourtBadge,
  Button,
  Card,
  CardFooter,
  CardHeader,
  DetailDrawer,
  EmptyState,
  Input,
  PageHeader,
  StatCard,
  StatusTag,
  Tabs,
  type StatusTagTone,
} from '@/components/ui';
import {
  formatCurrency,
  formatDateTime,
  formatRelativeTimestamp,
  getMessagesForClient,
  getTeamMemberById,
  isFinanceOnlyMessage,
  sanitizeFinanceText,
} from '@/utils';

const HEALTH_TONES: Record<ClientHealth, StatusTagTone> = {
  healthy: 'done',
  attention: 'progress',
  at_risk: 'overdue',
};

export function ClientsPage() {
  const { canAccess } = useRole();
  const canViewFinance = canAccess('finance');
  const [query, setQuery] = useState('');
  const [healthTab, setHealthTab] = useState<'all' | ClientHealth>('all');
  const [tierTab, setTierTab] = useState<'all' | ClientTier>('all');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);

  const clients = workspaceDataset.clients;

  const clientMetrics = useMemo(() => {
    const needAttention = clients.filter(
      (c) => c.health === 'attention' || c.health === 'at_risk',
    ).length;
    const totalActiveProjects = workspaceDataset.projects.filter(
      (p) => p.status !== 'delivered',
    ).length;
    const pendingApprovals = workspaceDataset.projects.filter(
      (p) => p.status === 'in_review' && p.ballInCourt === 'client',
    ).length;
    const unreadComms = workspaceDataset.messages.filter(
      (m) =>
        m.unread && (canViewFinance || !isFinanceOnlyMessage(m.senderRole, m.subject)),
    ).length;
    return { needAttention, totalActiveProjects, pendingApprovals, unreadComms };
  }, [clients, canViewFinance]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return clients.filter((client) => {
      if (healthTab !== 'all' && client.health !== healthTab) return false;
      if (tierTab !== 'all' && client.tier !== tierTab) return false;
      if (!q) return true;
      const owner = getTeamMemberById(workspaceDataset, client.accountLeadId);
      return (
        client.name.toLowerCase().includes(q) ||
        client.brand.toLowerCase().includes(q) ||
        client.industry.toLowerCase().includes(q) ||
        client.code.toLowerCase().includes(q) ||
        (owner?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [clients, healthTab, tierTab, query]);

  const selectedClient: Client | null = useMemo(
    () => clients.find((c) => c.id === selectedClientId) ?? null,
    [clients, selectedClientId],
  );

  const selectedProjects = selectedClient
    ? workspaceDataset.projects.filter((p) => p.clientId === selectedClient.id)
    : [];
  const selectedMessages = selectedClient
    ? getMessagesForClient(workspaceDataset, selectedClient.id).filter(
        (m) => canViewFinance || !isFinanceOnlyMessage(m.senderRole, m.subject),
      )
    : [];
  const selectedInvoices = selectedClient
    ? workspaceDataset.invoices.filter((i) => i.clientId === selectedClient.id)
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Modules' }, { label: 'Clients' }]}
        eyebrow="Relationships module · Role: Lead & Editor"
        title="Clients"
        subtitle="Account profiles, brand context, active projects, pending approvals, and recent communications with one-click meeting prep."
        actions={
          <StatusTag tone="neutral">
            <span className="font-mono tabular-nums">{clients.length}</span> active clients
          </StatusTag>
        }
      />

      <section
        aria-label="Client summary"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Active clients"
          value={clients.length}
          hint={`${clients.filter((c) => c.tier === 'Retainer').length} retainers · ${clients.filter((c) => c.tier === 'Campaign').length} campaigns`}
        />
        <StatCard
          label="Need attention"
          value={clientMetrics.needAttention}
          hint="Attention or at-risk accounts"
          accent="overdue"
        />
        <StatCard
          label="Pending approvals"
          value={clientMetrics.pendingApprovals}
          hint="Client sign-offs on review cuts"
          accent="client"
        />
        <StatCard
          label="Unread messages"
          value={clientMetrics.unreadComms}
          hint={`${clientMetrics.totalActiveProjects} active projects linked`}
          accent="team"
        />
      </section>

      <Card>
        <CardHeader
          title="Client directory"
          description="Open any profile for contacts and timelines, or launch Prepare for Client Call directly."
          action={
            <StatusTag tone="neutral">
              <span className="font-mono tabular-nums">{filtered.length}</span> shown
            </StatusTag>
          }
        />

        <div className="mt-3 space-y-4">
          <Tabs
            ariaLabel="Filter clients by relationship health"
            variant="underline"
            value={healthTab}
            onChange={(id) => setHealthTab(id as 'all' | ClientHealth)}
            items={[
              { id: 'all', label: 'All clients', count: clients.length },
              {
                id: 'at_risk',
                label: 'At risk',
                count: clients.filter((c) => c.health === 'at_risk').length,
              },
              {
                id: 'attention',
                label: 'Attention',
                count: clients.filter((c) => c.health === 'attention').length,
              },
              {
                id: 'healthy',
                label: 'Healthy',
                count: clients.filter((c) => c.health === 'healthy').length,
              },
            ]}
          />

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <Tabs
              ariaLabel="Filter clients by tier"
              variant="segmented"
              value={tierTab}
              onChange={(id) => setTierTab(id as 'all' | ClientTier)}
              items={[
                { id: 'all', label: 'All tiers' },
                { id: 'Retainer', label: 'Retainer' },
                { id: 'Campaign', label: 'Campaign' },
                { id: 'Advisory', label: 'Advisory' },
              ]}
            />
            <Input
              aria-label="Search clients"
              containerClassName="w-full md:w-72"
              placeholder="Search client, brand, owner…"
              leftIcon={<Search className="h-3.5 w-3.5" />}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onClear={() => setQuery('')}
            />
          </div>

          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {filtered.map((client) => {
                const owner = getTeamMemberById(workspaceDataset, client.accountLeadId);
                const activeProjects = workspaceDataset.projects.filter(
                  (p) => p.clientId === client.id && p.status !== 'delivered',
                );
                const pendingApprovals = activeProjects.filter(
                  (p) => p.status === 'in_review' || p.status === 'blocked',
                ).length;
                const latestMessage = getMessagesForClient(
                  workspaceDataset,
                  client.id,
                ).find(
                  (m) =>
                    canViewFinance ||
                    !isFinanceOnlyMessage(m.senderRole, m.subject),
                );
                const visibleSummary = canViewFinance
                  ? client.summary
                  : client.summary.replace(
                      /\s+and an overdue milestone invoice/gi,
                      '',
                    );

                return (
                  <Card
                    key={client.id}
                    variant="subtle"
                    className="flex flex-col justify-between p-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-[11px] text-text-muted">
                            {client.code} · {client.brand} · {client.tier}
                          </p>
                          <h3 className="mt-0.5 font-serif text-xl text-text-primary">
                            {client.name}
                          </h3>
                        </div>
                        <StatusTag tone={HEALTH_TONES[client.health]} dot>
                          {client.health.replace('_', ' ')}
                        </StatusTag>
                      </div>

                      <p className="text-xs leading-relaxed text-text-secondary">
                        {visibleSummary}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary">
                        <span>
                          <span className="text-text-muted">Owner:</span>{' '}
                          <strong className="font-medium text-text-primary">
                            {owner?.name ?? 'Studio'}
                          </strong>
                        </span>
                        <span className="font-mono tabular-nums">
                          {activeProjects.length} active project{activeProjects.length === 1 ? '' : 's'}
                        </span>
                        {pendingApprovals > 0 ? (
                          <StatusTag tone="client">
                            {pendingApprovals} pending
                          </StatusTag>
                        ) : null}
                      </div>

                      {latestMessage ? (
                        <div className="rounded-sm border border-border bg-surface px-3 py-2.5">
                          <div className="flex items-center justify-between gap-2 text-[11px] text-text-muted">
                            <span className="inline-flex items-center gap-1 font-medium">
                              <MessageSquareText className="h-3 w-3 text-accent" aria-hidden="true" />
                              {latestMessage.senderName}
                              {latestMessage.unread ? (
                                <StatusTag tone="accent" className="ml-1 px-1.5 py-0 text-[10px]">
                                  Unread
                                </StatusTag>
                              ) : null}
                            </span>
                            <span className="font-mono tabular-nums">
                              {formatRelativeTimestamp(
                                latestMessage.sentAt,
                                workspaceDataset.referenceDate,
                              )}
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs text-text-secondary">
                            {sanitizeFinanceText(latestMessage.preview, canViewFinance)}
                          </p>
                        </div>
                      ) : null}
                    </div>

                    <CardFooter className="mt-4 pt-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedClientId(client.id)}
                      >
                        View profile
                      </Button>
                      <Link to={`/clients/${client.id}/prep`}>
                        <Button
                          variant="primary"
                          size="sm"
                          rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                        >
                          Prepare for Client Call
                        </Button>
                      </Link>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          ) : (
            <EmptyState
              compact
              icon={Users}
              title="No matching clients"
              description="Adjust health, tier, or search filters to view client profiles."
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setQuery('');
                    setHealthTab('all');
                    setTierTab('all');
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          )}
        </div>
      </Card>

      <DetailDrawer
        open={Boolean(selectedClient)}
        onClose={() => setSelectedClientId(null)}
        eyebrow={selectedClient ? `${selectedClient.code} · ${selectedClient.brand}` : undefined}
        title={selectedClient?.name ?? ''}
        subtitle={
          selectedClient
            ? `${selectedClient.industry} · ${selectedClient.tier}`
            : undefined
        }
        badges={
          selectedClient ? (
            <>
              <StatusTag tone={HEALTH_TONES[selectedClient.health]} dot>
                {selectedClient.health.replace('_', ' ')}
              </StatusTag>
              {selectedClient.tags.map((tag) => (
                <StatusTag key={tag} tone="neutral">
                  {tag}
                </StatusTag>
              ))}
            </>
          ) : null
        }
        footer={
          selectedClient ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link to={`/clients/${selectedClient.id}/prep`}>
                <Button
                  variant="primary"
                  size="sm"
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                >
                  Prepare for Client Call
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={() => setSelectedClientId(null)}>
                Close
              </Button>
            </div>
          ) : null
        }
      >
        {selectedClient ? (
          <>
            <p className="text-[13.5px] leading-relaxed text-text-secondary">
              {canViewFinance
                ? selectedClient.summary
                : selectedClient.summary.replace(
                    /\s+and an overdue milestone invoice/gi,
                    '',
                  )}
            </p>

            {selectedClient.nextMeetingAt ? (
              <Card variant="subtle" className="p-3">
                <p className="text-[11px] text-text-muted uppercase">Next meeting</p>
                <p className="mt-1 text-sm font-medium text-text-primary">
                  {selectedClient.nextMeetingTitle}
                </p>
                <p className="font-mono text-xs text-text-secondary">
                  {formatDateTime(selectedClient.nextMeetingAt)}
                </p>
              </Card>
            ) : null}

            <div className="space-y-2 border-t border-border pt-4">
              <h3 className="text-xs font-medium tracking-[0.04em] text-text-muted uppercase">
                Client contacts
              </h3>
              <ul className="space-y-2">
                {selectedClient.contacts.map((contact) => (
                  <li
                    key={contact.id}
                    className="flex items-center justify-between rounded-sm border border-border bg-surface-subtle/50 px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-medium text-text-primary">{contact.name}</p>
                      <p className="text-text-muted">{contact.role}</p>
                    </div>
                    <span className="font-mono text-[11px] text-text-secondary">
                      {contact.email}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 border-t border-border pt-4">
              <h3 className="text-xs font-medium tracking-[0.04em] text-text-muted uppercase">
                Active &amp; recent projects ({selectedProjects.length})
              </h3>
              <ul className="space-y-1.5">
                {selectedProjects.map((project) => (
                  <li key={project.id}>
                    <Link
                      to={`/projects?focus=${encodeURIComponent(project.code)}`}
                      className="flex items-center justify-between gap-2 rounded-sm border border-border bg-surface-subtle/50 px-3 py-2 text-xs hover:border-border-strong hover:bg-surface-hover"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-text-primary">
                          {project.title}
                        </p>
                        <p className="font-mono text-[10.5px] text-text-muted">
                          {project.code} · {project.status.replace('_', ' ')}
                        </p>
                      </div>
                      <BallInCourtBadge value={project.ballInCourt} compact />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 border-t border-border pt-4">
              <h3 className="text-xs font-medium tracking-[0.04em] text-text-muted uppercase">
                Recent communications ({selectedMessages.length})
              </h3>
              <ul className="space-y-2">
                {selectedMessages.map((msg) => (
                  <li
                    key={msg.id}
                    className="rounded-sm border border-border bg-surface-subtle/40 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-text-primary">
                        {sanitizeFinanceText(msg.subject, canViewFinance)}
                      </span>
                      <span className="font-mono text-[10.5px] text-text-muted">
                        {formatRelativeTimestamp(msg.sentAt, workspaceDataset.referenceDate)}
                      </span>
                    </div>
                    <p className="mt-1 text-text-secondary">
                      {sanitizeFinanceText(msg.body, canViewFinance)}
                    </p>
                    <p className="mt-1.5 text-[11px] text-text-muted">
                      {msg.senderName} · {msg.channel.replace('_', ' ')}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            {canAccess('finance') && selectedInvoices.length > 0 ? (
              <div className="space-y-2 border-t border-border pt-4">
                <h3 className="text-xs font-medium tracking-[0.04em] text-text-muted uppercase">
                  Billing snapshot
                </h3>
                <p className="text-xs text-text-secondary">
                  Retainer:{' '}
                  <span className="font-mono text-text-primary tabular-nums">
                    {formatCurrency(selectedClient.monthlyRetainer, selectedClient.currency)}/mo
                  </span>
                </p>
                <ul className="space-y-1.5">
                  {selectedInvoices.map((inv) => (
                    <li key={inv.id}>
                      <Link
                        to={`/finance?focus=${encodeURIComponent(inv.number)}`}
                        className="flex items-center justify-between rounded-sm border border-border bg-surface-subtle/50 px-3 py-2 text-xs hover:border-border-strong hover:bg-surface-hover"
                      >
                        <span className="font-mono text-text-primary">{inv.number}</span>
                        <span className="font-mono text-text-secondary tabular-nums">
                          {formatCurrency(inv.amount, inv.currency)} · {inv.status}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </>
        ) : null}
      </DetailDrawer>
    </div>
  );
}
