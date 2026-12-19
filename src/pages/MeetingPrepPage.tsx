import { useMemo } from 'react';
import {
  ArrowRight,
  CalendarClock,
  Lock,
  MessageSquareText,
  UserCheck,
  Users,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useRole } from '@/context/RoleContext';
import { workspaceDataset } from '@/data';
import {
  Alert,
  BallInCourtBadge,
  Breadcrumbs,
  Button,
  Card,
  CardHeader,
  EmptyState,
  StatusTag,
  type StatusTagTone,
} from '@/components/ui';
import { ActionSplitColumn } from '@/components/meeting/ActionSplitCard';
import {
  buildClientActionItems,
  buildMeetingAgenda,
  formatCurrency,
  formatDateTime,
  formatRelativeDay,
  formatRelativeTimestamp,
  formatShortDate,
  getClientMeetingBundle,
  getTeamMemberById,
  isFinanceOnlyMessage,
  isOverdue,
  sanitizeFinanceText,
} from '@/utils';

const HEALTH_TONES: Record<'healthy' | 'attention' | 'at_risk', StatusTagTone> = {
  healthy: 'done',
  attention: 'progress',
  at_risk: 'overdue',
};

export function MeetingPrepPage() {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const { canAccess } = useRole();

  const targetId = clientId ?? workspaceDataset.clients[0]?.id ?? '';
  const bundle = useMemo(
    () => getClientMeetingBundle(workspaceDataset, targetId),
    [targetId],
  );

  const canViewFinance = canAccess('finance');
  const canViewSales = canAccess('sales');
  const canViewHiring = canAccess('hiring');

  const { waitingOnClient, waitingOnTeam } = useMemo(() => {
    if (!bundle) return { waitingOnClient: [], waitingOnTeam: [] };
    return buildClientActionItems(workspaceDataset, bundle, canAccess);
  }, [bundle, canAccess]);

  const agenda = useMemo(
    () => buildMeetingAgenda(waitingOnClient, waitingOnTeam),
    [waitingOnClient, waitingOnTeam],
  );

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

  const activeProjects = bundle.projects.filter((p) => p.status !== 'delivered');
  const outstandingInvoices = bundle.invoices.filter((i) => i.status !== 'paid');
  const openSales = bundle.sales.filter((s) => s.stage !== 'won');
  const visibleMessages = bundle.messages.filter(
    (msg) => canViewFinance || !isFinanceOnlyMessage(msg.senderRole, msg.subject),
  );
  const visibleLatestMessage = visibleMessages[0];
  const latestLinkedProject = visibleLatestMessage?.projectId
    ? bundle.projects.find((p) => p.id === visibleLatestMessage.projectId)
    : undefined;

  return (
    <div className="space-y-4">
      {/* Compact top navigation + client selector (keeps latest client message high above the fold at 1440×900) */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <Breadcrumbs
          items={[
            { label: 'Clients', to: '/clients' },
            { label: bundle.client.name },
            { label: 'Client briefing' },
          ]}
        />

        <div className="flex items-center gap-2">
          <label
            htmlFor="briefing-client-select"
            className="text-xs font-medium text-text-muted whitespace-nowrap"
          >
            Switch client
          </label>
          <select
            id="briefing-client-select"
            value={bundle.client.id}
            onChange={(e) => navigate(`/clients/${e.target.value}/prep`)}
            className="h-8 rounded-sm border border-border bg-surface px-2.5 text-xs font-medium text-text-primary transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-accent"
          >
            {workspaceDataset.clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name} ({client.tier})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tight editorial briefing header */}
      <header className="flex flex-col gap-3 border-b border-border pb-3.5 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-medium tracking-[0.06em] text-text-muted uppercase">
              {bundle.client.code} · {bundle.client.brand} · {bundle.client.tier}
            </span>
            <StatusTag tone={HEALTH_TONES[bundle.client.health]} dot>
              {bundle.client.health.replace('_', ' ')}
            </StatusTag>
          </div>
          <h1 className="mt-1 font-serif text-[clamp(1.6rem,2.2vw,2.05rem)] font-normal leading-[1.1] tracking-[-0.02em] text-text-primary">
            {bundle.client.name}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-secondary">
            <span>
              <span className="text-text-muted">Account lead:</span>{' '}
              <strong className="font-medium text-text-primary">
                {bundle.accountLead?.name ?? 'Studio team'}
              </strong>
            </span>
            {bundle.client.nextMeetingAt && bundle.client.nextMeetingTitle ? (
              <span className="inline-flex items-center gap-1 text-text-secondary">
                <CalendarClock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>{bundle.client.nextMeetingTitle}</span>
                <span className="font-mono text-[11px] text-text-muted">
                  ({formatDateTime(bundle.client.nextMeetingAt)})
                </span>
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <StatusTag tone="client" icon={<UserCheck className="h-3 w-3" />}>
            <span className="font-mono tabular-nums">{waitingOnClient.length}</span> on client
          </StatusTag>
          <StatusTag tone="team" icon={<Users className="h-3 w-3" />}>
            <span className="font-mono tabular-nums">{waitingOnTeam.length}</span> on team
          </StatusTag>
        </div>
      </header>

      {/* Latest client message — prominently anchored above the fold at 1440×900 */}
      {visibleLatestMessage ? (
        <section id="latest-client-message" aria-label="Latest client message">
          <Card variant="accent" className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <MessageSquareText className="h-4 w-4 text-accent" aria-hidden="true" />
                <span className="text-[11px] font-medium tracking-[0.06em] text-text-muted uppercase">
                  Latest client message · {visibleLatestMessage.channel.replace('_', ' ')}
                </span>
                {visibleLatestMessage.unread ? (
                  <StatusTag tone="accent">Unread</StatusTag>
                ) : null}
                {visibleLatestMessage.requiresResponse ? (
                  <StatusTag tone="team">Needs reply</StatusTag>
                ) : null}
                {latestLinkedProject ? (
                  <Link
                    to={`/projects?focus=${encodeURIComponent(latestLinkedProject.code)}`}
                  >
                    <StatusTag tone="neutral">{latestLinkedProject.code}</StatusTag>
                  </Link>
                ) : null}
              </div>
              <span className="font-mono text-[11.5px] text-text-muted tabular-nums">
                {formatRelativeTimestamp(
                  visibleLatestMessage.sentAt,
                  workspaceDataset.referenceDate,
                )}{' '}
                · {formatDateTime(visibleLatestMessage.sentAt)}
              </span>
            </div>

            <h2 className="mt-2 font-serif text-[19px] font-normal leading-snug text-text-primary">
              {sanitizeFinanceText(visibleLatestMessage.subject, canViewFinance)}
            </h2>
            <p className="mt-1 text-[13.5px] leading-relaxed text-text-secondary">
              “{sanitizeFinanceText(visibleLatestMessage.body, canViewFinance)}”
            </p>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2 text-xs text-text-muted">
              <span>
                <strong className="font-medium text-text-primary">
                  {visibleLatestMessage.senderName}
                </strong>{' '}
                — {visibleLatestMessage.senderRole}
              </span>
              <BallInCourtBadge value={visibleLatestMessage.ballInCourt} compact />
            </div>
          </Card>
        </section>
      ) : null}

      {/* Two clearly distinguishable actionable columns: Waiting on client vs Waiting on our team */}
      <section
        aria-label="Action ownership split"
        className="grid grid-cols-1 gap-4 lg:grid-cols-2"
      >
        <ActionSplitColumn variant="client" items={waitingOnClient} />
        <ActionSplitColumn variant="team" items={waitingOnTeam} />
      </section>

      {/* Deterministic Meeting Agenda generated strictly from permitted live records */}
      <Card>
        <CardHeader
          title="Suggested meeting agenda"
          description="Deterministically generated from overdue items, active blockers, latest messages, and permitted pipeline/billing records."
          action={
            <StatusTag tone="neutral">
              <span className="font-mono tabular-nums">{agenda.length}</span> talking points
            </StatusTag>
          }
        />
        {agenda.length > 0 ? (
          <ol className="mt-2 divide-y divide-border">
            {agenda.map((point) => (
              <li
                key={point.id}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex min-w-0 gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border-strong bg-surface-subtle font-mono text-[11px] font-medium text-text-primary"
                  >
                    {point.order}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[11px] text-text-muted">
                        {point.sourceCode}
                      </span>
                      <p className="text-[13.5px] font-medium text-text-primary">
                        {point.title}
                      </p>
                    </div>
                    <p className="mt-0.5 text-xs text-text-secondary">
                      {point.reason}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2 pl-9 sm:pl-0">
                  <StatusTag tone={point.ballInCourt === 'client' ? 'client' : 'team'}>
                    {point.ownerHint}
                  </StatusTag>
                  {point.route.startsWith('#') ? (
                    <a
                      href={point.route}
                      className="text-xs font-medium text-accent hover:underline"
                    >
                      Source
                    </a>
                  ) : (
                    <Link
                      to={point.route}
                      className="text-xs font-medium text-accent hover:underline"
                    >
                      Source
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <div className="mt-3">
            <EmptyState
              compact
              title="No urgent agenda blockers"
              description="Use this meeting to review upcoming deliverables and long-term goals."
            />
          </div>
        )}
      </Card>

      {/* Role-aware restriction callout for Editors */}
      {!canViewFinance || !canViewSales || !canViewHiring ? (
        <Alert tone="accent" title="Restricted Editor briefing view">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Finance, Sales, and Hiring details are excluded from this briefing and its generated agenda under your current role.
          </span>
        </Alert>
      ) : null}

      {/* Cross-module detailed context sections */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Projects & Deliverables */}
        <Card>
          <CardHeader
            title={`Active projects (${activeProjects.length})`}
            description="Deliverable progress, blockers, and upcoming deadlines."
            action={
              <Link to="/projects">
                <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                  Projects
                </Button>
              </Link>
            }
          />
          <ul className="mt-2 divide-y divide-border">
            {bundle.projects.map((project) => {
              const owner = getTeamMemberById(workspaceDataset, project.ownerId);
              const overdue =
                project.status !== 'delivered' &&
                isOverdue(project.dueDate, workspaceDataset.referenceDate);
              return (
                <li key={project.id} className="py-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      to={`/projects?focus=${encodeURIComponent(project.code)}`}
                      className="text-[13px] font-medium text-text-primary hover:text-accent hover:underline"
                    >
                      {project.title}
                    </Link>
                    <span
                      className={`font-mono tabular-nums ${
                        overdue ? 'font-medium text-overdue-fg' : 'text-text-muted'
                      }`}
                    >
                      {project.status === 'delivered'
                        ? 'Delivered'
                        : formatRelativeDay(project.dueDate, workspaceDataset.referenceDate)}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-subtle">
                      <div
                        className="h-full rounded-full bg-accent"
                        style={{ width: `${project.progressPercent}%` }}
                      />
                    </div>
                    <span className="font-mono text-[11px] text-text-muted tabular-nums">
                      {project.completedDeliverablesCount}/{project.deliverablesCount} · {project.progressPercent}%
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-text-muted">
                    <span>
                      {project.code} · Owner: {owner?.name ?? 'Studio'}
                    </span>
                    <BallInCourtBadge value={project.ballInCourt} compact />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>

        {/* Client profile, contacts & recent communications */}
        <Card>
          <CardHeader
            title="Client profile & communications"
            description={`${bundle.client.industry} · ${bundle.client.contacts.length} contact${bundle.client.contacts.length === 1 ? '' : 's'}`}
          />
          <p className="mt-3 text-xs leading-relaxed text-text-secondary">
            {canViewFinance
              ? bundle.client.summary
              : bundle.client.summary.replace(
                  /\s+and an overdue milestone invoice/gi,
                  '',
                )}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {bundle.client.contacts.map((contact) => (
              <span
                key={contact.id}
                className="rounded-sm border border-border bg-surface-subtle px-2.5 py-1 text-[11.5px] text-text-secondary"
              >
                <strong className="font-medium text-text-primary">{contact.name}</strong> · {contact.role}
              </span>
            ))}
          </div>

          <h3 className="mt-4 border-t border-border pt-3 text-[11px] font-medium tracking-[0.06em] text-text-muted uppercase">
            Recent messages ({visibleMessages.length})
          </h3>
          <ul className="mt-2 divide-y divide-border">
            {visibleMessages.map((msg) => (
              <li key={msg.id} className="py-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-text-primary">
                    {sanitizeFinanceText(msg.subject, canViewFinance)}
                  </span>
                  <span className="font-mono text-[10.5px] text-text-muted whitespace-nowrap">
                    {formatRelativeTimestamp(msg.sentAt, workspaceDataset.referenceDate)}
                  </span>
                </div>
                <p className="mt-0.5 text-text-secondary">
                  {sanitizeFinanceText(msg.preview, canViewFinance)}
                </p>
                <p className="mt-1 text-[11px] text-text-muted">
                  {msg.senderName} · {msg.channel.replace('_', ' ')}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Permitted-only business modules: Finance, Sales, Hiring */}
      {canViewFinance || canViewSales || canViewHiring ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {canViewFinance ? (
            <Card>
              <CardHeader
                title={`Finance (${outstandingInvoices.length} open)`}
                description={`Retainer: ${formatCurrency(bundle.client.monthlyRetainer, bundle.client.currency)}/mo`}
                action={
                  <Link to="/finance" className="text-xs font-medium text-accent hover:underline">
                    View all
                  </Link>
                }
              />
              {bundle.invoices.length > 0 ? (
                <ul className="mt-2 divide-y divide-border text-xs">
                  {bundle.invoices.map((inv) => (
                    <li key={inv.id} className="py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <Link
                          to={`/finance?focus=${encodeURIComponent(inv.number)}`}
                          className="font-mono font-medium text-text-primary hover:text-accent hover:underline"
                        >
                          {inv.number}
                        </Link>
                        <span className="font-mono font-medium text-text-primary tabular-nums">
                          {formatCurrency(inv.amount, inv.currency)}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <StatusTag
                          tone={
                            inv.status === 'overdue'
                              ? 'overdue'
                              : inv.status === 'paid'
                                ? 'done'
                                : inv.status === 'sent'
                                  ? 'review'
                                  : 'neutral'
                          }
                          dot
                        >
                          {inv.status}
                        </StatusTag>
                        <span className="font-mono text-[10.5px] text-text-muted">
                          Due {formatShortDate(inv.dueDate)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-xs text-text-muted">No invoices linked to this client.</p>
              )}
            </Card>
          ) : null}

          {canViewSales ? (
            <Card>
              <CardHeader
                title={`Sales (${openSales.length} active)`}
                description="Expansions, renewals, and pending proposals."
                action={
                  <Link to="/sales" className="text-xs font-medium text-accent hover:underline">
                    View all
                  </Link>
                }
              />
              {bundle.sales.length > 0 ? (
                <ul className="mt-2 divide-y divide-border text-xs">
                  {bundle.sales.map((opp) => (
                    <li key={opp.id} className="py-2.5">
                      <Link
                        to={`/sales?focus=${encodeURIComponent(opp.code)}`}
                        className="font-medium text-text-primary hover:text-accent hover:underline"
                      >
                        {opp.title}
                      </Link>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <StatusTag tone={opp.stage === 'paused' ? 'blocked' : 'progress'}>
                          {opp.stage.replace('_', ' ')}
                        </StatusTag>
                        <span className="font-mono text-text-primary tabular-nums">
                          {formatCurrency(opp.estimatedValue, opp.currency)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-xs text-text-muted">No sales opportunities linked.</p>
              )}
            </Card>
          ) : null}

          {canViewHiring ? (
            <Card>
              <CardHeader
                title={`Hiring (${bundle.hiring.length})`}
                description="Staffing requirements linked to client demand."
                action={
                  <Link to="/hiring" className="text-xs font-medium text-accent hover:underline">
                    View all
                  </Link>
                }
              />
              {bundle.hiring.length > 0 ? (
                <ul className="mt-2 divide-y divide-border text-xs">
                  {bundle.hiring.map((role) => (
                    <li key={role.id} className="py-2.5">
                      <p className="font-medium text-text-primary">{role.roleTitle}</p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <StatusTag tone={role.stage === 'filled' ? 'done' : 'progress'}>
                          {role.stage.replace('_', ' ')}
                        </StatusTag>
                        <span className="font-mono text-[10.5px] text-text-muted">
                          {role.code} · {formatShortDate(role.targetStartDate)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-xs text-text-muted">
                  No staffing dependencies linked to this client.
                </p>
              )}
            </Card>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
