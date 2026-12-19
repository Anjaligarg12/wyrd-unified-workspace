import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  FolderKanban,
  RotateCcw,
  Search,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useRole } from '@/context/RoleContext';
import { workspaceDataset } from '@/data';
import type { BallInCourt, Project, ProjectStatus } from '@/types';
import {
  Alert,
  BallInCourtBadge,
  Button,
  Card,
  CardHeader,
  DetailDrawer,
  EmptyState,
  Input,
  PageHeader,
  StatCard,
  StatusTag,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeaderCell,
  TableRow,
  Tabs,
  type StatusTagTone,
} from '@/components/ui';
import {
  formatCurrency,
  formatRelativeDay,
  formatShortDate,
  getClientById,
  getTeamMemberById,
  isOverdue,
} from '@/utils';

const STATUS_LABELS: Record<ProjectStatus, string> = {
  backlog: 'Backlog',
  in_progress: 'In progress',
  in_review: 'In review',
  blocked: 'Blocked',
  delivered: 'Delivered',
};

const STATUS_TONES: Record<ProjectStatus, StatusTagTone> = {
  backlog: 'neutral',
  in_progress: 'progress',
  in_review: 'review',
  blocked: 'blocked',
  delivered: 'done',
};

const PRIORITY_TONES: Record<Project['priority'], StatusTagTone> = {
  high: 'overdue',
  medium: 'progress',
  low: 'neutral',
};

export function ProjectsPage() {
  const { canAccess } = useRole();
  const [searchParams, setSearchParams] = useSearchParams();
  const focusParam = searchParams.get('focus') ?? '';

  const [projects, setProjects] = useState<Project[]>(() => workspaceDataset.projects);
  const [query, setQuery] = useState('');
  const [statusTab, setStatusTab] = useState<'all' | ProjectStatus>('all');
  const [ownershipTab, setOwnershipTab] = useState<'all' | BallInCourt>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [simulatedNotice, setSimulatedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!focusParam) return;
    const match = projects.find(
      (p) => p.code.toLowerCase() === focusParam.toLowerCase() || p.id === focusParam,
    );
    if (match) {
      setSelectedId(match.id);
      setQuery(match.code);
    }
  }, [focusParam]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeProjects = projects.filter((p) => p.status !== 'delivered');
  const blockedOrOverdueCount = activeProjects.filter(
    (p) =>
      p.status === 'blocked' ||
      isOverdue(p.dueDate, workspaceDataset.referenceDate),
  ).length;
  const inReviewCount = activeProjects.filter((p) => p.status === 'in_review').length;
  const waitingOnTeamCount = activeProjects.filter((p) => p.ballInCourt === 'team').length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((project) => {
      if (statusTab !== 'all' && project.status !== statusTab) return false;
      if (ownershipTab !== 'all' && project.ballInCourt !== ownershipTab) return false;
      if (!q) return true;
      const client = getClientById(workspaceDataset, project.clientId);
      const owner = getTeamMemberById(workspaceDataset, project.ownerId);
      return (
        project.title.toLowerCase().includes(q) ||
        project.code.toLowerCase().includes(q) ||
        project.type.toLowerCase().includes(q) ||
        (client?.name.toLowerCase().includes(q) ?? false) ||
        (owner?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [projects, query, statusTab, ownershipTab]);

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedId) ?? null,
    [projects, selectedId],
  );

  const selectedClient = selectedProject
    ? getClientById(workspaceDataset, selectedProject.clientId)
    : undefined;
  const selectedOwner = selectedProject
    ? getTeamMemberById(workspaceDataset, selectedProject.ownerId)
    : undefined;
  const selectedInvoices = selectedProject
    ? workspaceDataset.invoices.filter((inv) =>
        selectedProject.relatedInvoiceIds.includes(inv.id),
      )
    : [];
  const selectedHiring = selectedProject
    ? workspaceDataset.hiring.filter((hir) =>
        hir.relatedProjectIds.includes(selectedProject.id),
      )
    : [];

  const clearFilters = () => {
    setQuery('');
    setStatusTab('all');
    setOwnershipTab('all');
    if (focusParam) {
      searchParams.delete('focus');
      setSearchParams(searchParams, { replace: true });
    }
  };

  const closeDrawer = () => {
    setSelectedId(null);
    if (focusParam) {
      searchParams.delete('focus');
      setSearchParams(searchParams, { replace: true });
    }
  };

  const updateProject = (id: string, patch: Partial<Project>, notice: string) => {
    setProjects((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
    setSimulatedNotice(notice);
  };

  const hasChanges = projects !== workspaceDataset.projects;

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Modules' }, { label: 'Projects' }]}
        eyebrow="Production module · Role: Lead & Editor"
        title="Projects"
        subtitle="Track active deliverables, progress, deadlines, owners, and client vs. team handoffs across the studio."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {hasChanges ? (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={() => {
                  setProjects(workspaceDataset.projects);
                  setSimulatedNotice(null);
                }}
              >
                Reset demo edits
              </Button>
            ) : null}
            <StatusTag tone="neutral">
              <span className="font-mono tabular-nums">{projects.length}</span> total
            </StatusTag>
          </div>
        }
      />

      {simulatedNotice ? (
        <Alert tone="info" title="Simulated session update" onDismiss={() => setSimulatedNotice(null)}>
          {simulatedNotice} Changes persist only until reload or reset.
        </Alert>
      ) : null}

      <section
        aria-label="Projects summary"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <button
          type="button"
          onClick={() => {
            setStatusTab('all');
            setOwnershipTab('all');
          }}
          className="text-left rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <StatCard
            label="Active projects"
            value={activeProjects.length}
            hint={`${projects.filter((p) => p.status === 'delivered').length} delivered`}
            className="h-full transition-colors hover:border-border-strong hover:bg-surface-hover"
          />
        </button>
        <button
          type="button"
          onClick={() => {
            setStatusTab('blocked');
            setOwnershipTab('all');
          }}
          className="text-left rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <StatCard
            label="Blocked / overdue"
            value={blockedOrOverdueCount}
            hint="Needs immediate unblocking"
            accent="overdue"
            className="h-full transition-colors hover:border-border-strong hover:bg-surface-hover"
          />
        </button>
        <button
          type="button"
          onClick={() => {
            setStatusTab('in_review');
            setOwnershipTab('all');
          }}
          className="text-left rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <StatCard
            label="In review"
            value={inReviewCount}
            hint="Awaiting client approvals"
            accent="client"
            className="h-full transition-colors hover:border-border-strong hover:bg-surface-hover"
          />
        </button>
        <button
          type="button"
          onClick={() => {
            setStatusTab('all');
            setOwnershipTab('team');
          }}
          className="text-left rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <StatCard
            label="Waiting on team"
            value={waitingOnTeamCount}
            hint="Work currently owed by Wyrd"
            accent="team"
            className="h-full transition-colors hover:border-border-strong hover:bg-surface-hover"
          />
        </button>
      </section>

      <Card>
        <CardHeader
          title="Project registry"
          description="Select any row or card to inspect deliverables, team assignments, and cross-module links."
          action={
            <StatusTag tone="neutral">
              <span className="font-mono tabular-nums">{filtered.length}</span> shown
            </StatusTag>
          }
        />

        <div className="mt-3 space-y-4">
          <Tabs
            ariaLabel="Filter projects by status"
            variant="underline"
            value={statusTab}
            onChange={(id) => setStatusTab(id as 'all' | ProjectStatus)}
            items={[
              { id: 'all', label: 'All', count: projects.length },
              ...(['blocked', 'in_review', 'in_progress', 'backlog', 'delivered'] as ProjectStatus[]).map(
                (st) => ({
                  id: st,
                  label: STATUS_LABELS[st],
                  count: projects.filter((p) => p.status === st).length,
                }),
              ),
            ]}
          />

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <Tabs
              ariaLabel="Filter projects by ownership"
              variant="segmented"
              value={ownershipTab}
              onChange={(id) => setOwnershipTab(id as 'all' | BallInCourt)}
              items={[
                { id: 'all', label: 'All owners' },
                { id: 'client', label: 'On client' },
                { id: 'team', label: 'On team' },
              ]}
            />
            <Input
              aria-label="Filter projects"
              containerClassName="w-full md:w-72"
              placeholder="Search code, title, client, owner…"
              leftIcon={<Search className="h-3.5 w-3.5" />}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onClear={clearFilters}
            />
          </div>

          {filtered.length > 0 ? (
            <>
              <div className="hidden lg:block">
                <TableContainer>
                  <TableHead>
                    <TableHeaderCell>Project</TableHeaderCell>
                    <TableHeaderCell>Client</TableHeaderCell>
                    <TableHeaderCell>Owner</TableHeaderCell>
                    <TableHeaderCell>Progress</TableHeaderCell>
                    <TableHeaderCell>Deliverables</TableHeaderCell>
                    <TableHeaderCell>Status</TableHeaderCell>
                    <TableHeaderCell>Priority</TableHeaderCell>
                    <TableHeaderCell>Due</TableHeaderCell>
                  </TableHead>
                  <TableBody>
                    {filtered.map((project) => {
                      const client = getClientById(workspaceDataset, project.clientId);
                      const owner = getTeamMemberById(workspaceDataset, project.ownerId);
                      const overdue =
                        project.status !== 'delivered' &&
                        isOverdue(project.dueDate, workspaceDataset.referenceDate);
                      return (
                        <TableRow
                          key={project.id}
                          interactive
                          selected={selectedId === project.id}
                          onActivate={() => setSelectedId(project.id)}
                          tone={
                            overdue
                              ? 'overdue'
                              : project.ballInCourt === 'client'
                                ? 'client'
                                : project.ballInCourt === 'team'
                                  ? 'team'
                                  : 'default'
                          }
                        >
                          <TableCell className="min-w-[220px]">
                            <p className="font-mono text-[10.5px] text-text-muted">
                              {project.code} · {project.type}
                            </p>
                            <p className="font-medium text-text-primary">
                              {project.title}
                            </p>
                          </TableCell>
                          <TableCell className="text-xs text-text-secondary whitespace-nowrap">
                            {client?.name ?? project.clientId}
                          </TableCell>
                          <TableCell className="whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
                              <span
                                aria-hidden="true"
                                className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-border bg-surface-subtle font-mono text-[9.5px] text-text-secondary"
                              >
                                {owner?.initials ?? 'ST'}
                              </span>
                              {owner?.name ?? 'Studio'}
                            </span>
                          </TableCell>
                          <TableCell className="min-w-[110px]">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-subtle">
                                <div
                                  className="h-full rounded-full bg-accent transition-all"
                                  style={{ width: `${project.progressPercent}%` }}
                                />
                              </div>
                              <span className="font-mono text-[11px] text-text-muted tabular-nums">
                                {project.progressPercent}%
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="font-mono text-xs text-text-secondary tabular-nums whitespace-nowrap">
                            {project.completedDeliverablesCount}/{project.deliverablesCount}
                          </TableCell>
                          <TableCell>
                            <StatusTag tone={STATUS_TONES[project.status]} dot>
                              {STATUS_LABELS[project.status]}
                            </StatusTag>
                          </TableCell>
                          <TableCell>
                            <StatusTag tone={PRIORITY_TONES[project.priority]}>
                              {project.priority}
                            </StatusTag>
                          </TableCell>
                          <TableCell className="whitespace-nowrap">
                            <p
                              className={`font-mono text-xs tabular-nums ${
                                overdue ? 'font-medium text-overdue-fg' : 'text-text-secondary'
                              }`}
                            >
                              {formatRelativeDay(project.dueDate, workspaceDataset.referenceDate)}
                            </p>
                            <p className="font-mono text-[10.5px] text-text-muted">
                              {formatShortDate(project.dueDate)}
                            </p>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </TableContainer>
              </div>

              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:hidden">
                {filtered.map((project) => {
                  const client = getClientById(workspaceDataset, project.clientId);
                  const owner = getTeamMemberById(workspaceDataset, project.ownerId);
                  const overdue =
                    project.status !== 'delivered' &&
                    isOverdue(project.dueDate, workspaceDataset.referenceDate);
                  return (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => setSelectedId(project.id)}
                      className={`rounded-sm border border-border border-l-[3px] bg-surface p-3.5 text-left transition-colors hover:bg-surface-hover ${
                        overdue
                          ? 'border-l-overdue-rail'
                          : project.ballInCourt === 'client'
                            ? 'border-l-wait-client-fg'
                            : project.ballInCourt === 'team'
                              ? 'border-l-wait-team-fg'
                              : 'border-l-border-strong'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-text-muted">
                        <span>{project.code} · {project.type}</span>
                        <span className={overdue ? 'font-medium text-overdue-fg' : ''}>
                          {formatRelativeDay(project.dueDate, workspaceDataset.referenceDate)}
                        </span>
                      </div>
                      <p className="mt-1 font-medium text-text-primary">{project.title}</p>
                      <p className="mt-0.5 text-xs text-text-secondary">
                        {client?.name} · {owner?.name} · {project.completedDeliverablesCount}/{project.deliverablesCount} deliverables
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <StatusTag tone={STATUS_TONES[project.status]} dot>
                          {STATUS_LABELS[project.status]}
                        </StatusTag>
                        <StatusTag tone={PRIORITY_TONES[project.priority]}>
                          {project.priority}
                        </StatusTag>
                        <BallInCourtBadge value={project.ballInCourt} compact />
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <EmptyState
              compact
              icon={FolderKanban}
              title="No matching projects"
              description="Try another search query or clear status and ownership filters."
              action={
                <Button variant="secondary" size="sm" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          )}
        </div>
      </Card>

      <DetailDrawer
        open={Boolean(selectedProject)}
        onClose={closeDrawer}
        eyebrow={selectedProject ? `${selectedProject.code} · ${selectedProject.type}` : undefined}
        title={selectedProject?.title ?? ''}
        subtitle={
          selectedClient
            ? `${selectedClient.name} · Due ${selectedProject ? formatShortDate(selectedProject.dueDate) : ''}`
            : undefined
        }
        badges={
          selectedProject ? (
            <>
              <StatusTag tone={STATUS_TONES[selectedProject.status]} dot>
                {STATUS_LABELS[selectedProject.status]}
              </StatusTag>
              <StatusTag tone={PRIORITY_TONES[selectedProject.priority]}>
                {selectedProject.priority} priority
              </StatusTag>
              <BallInCourtBadge value={selectedProject.ballInCourt} />
            </>
          ) : null
        }
        footer={
          selectedProject && selectedClient ? (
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
              <Button variant="ghost" size="sm" onClick={closeDrawer}>
                Close
              </Button>
            </div>
          ) : null
        }
      >
        {selectedProject ? (
          <>
            <p className="text-[13.5px] leading-relaxed text-text-secondary">
              {selectedProject.summary}
            </p>

            {selectedProject.waitingReason ? (
              <Alert
                tone={selectedProject.ballInCourt === 'client' ? 'accent' : 'warning'}
                title={
                  selectedProject.ballInCourt === 'client'
                    ? 'Waiting on client'
                    : 'Waiting on our team'
                }
              >
                {selectedProject.waitingReason}
              </Alert>
            ) : null}

            <div className="grid grid-cols-2 gap-3">
              <Card variant="subtle" className="p-3">
                <p className="text-[11px] text-text-muted uppercase">Progress</p>
                <p className="mt-1 font-serif text-xl text-text-primary tabular-nums">
                  {selectedProject.progressPercent}%
                </p>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-border/60">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${selectedProject.progressPercent}%` }}
                  />
                </div>
              </Card>
              <Card variant="subtle" className="p-3">
                <p className="text-[11px] text-text-muted uppercase">Deliverables</p>
                <p className="mt-1 font-serif text-xl text-text-primary tabular-nums">
                  {selectedProject.completedDeliverablesCount} / {selectedProject.deliverablesCount}
                </p>
                <p className="mt-1 text-[11px] text-text-muted">Completed assets</p>
              </Card>
            </div>

            <div className="space-y-2 border-t border-border pt-4">
              <h3 className="text-xs font-medium tracking-[0.04em] text-text-muted uppercase">
                Assigned team
              </h3>
              <div className="text-xs text-text-secondary">
                <p>
                  <span className="font-medium text-text-primary">Owner:</span>{' '}
                  {selectedOwner?.name ?? 'Studio'} ({selectedOwner?.title})
                </p>
                <p className="mt-1">
                  <span className="font-medium text-text-primary">Editors:</span>{' '}
                  {selectedProject.editorIds
                    .map((id) => getTeamMemberById(workspaceDataset, id)?.name ?? id)
                    .join(', ')}
                </p>
              </div>
            </div>

            {/* Simulated workflow actions */}
            <div className="space-y-2.5 border-t border-border pt-4">
              <h3 className="text-xs font-medium tracking-[0.04em] text-text-muted uppercase">
                Simulated actions (session only)
              </h3>
              <div className="flex flex-wrap gap-2">
                {selectedProject.ballInCourt !== 'none' ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      const nextBall: BallInCourt =
                        selectedProject.ballInCourt === 'client' ? 'team' : 'client';
                      updateProject(
                        selectedProject.id,
                        { ballInCourt: nextBall },
                        `Toggled ${selectedProject.code} ownership to waiting on ${nextBall}.`,
                      );
                    }}
                  >
                    Switch to waiting on {selectedProject.ballInCourt === 'client' ? 'team' : 'client'}
                  </Button>
                ) : null}
                {selectedProject.status !== 'delivered' ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      updateProject(
                        selectedProject.id,
                        {
                          status: 'delivered',
                          ballInCourt: 'none',
                          progressPercent: 100,
                          completedDeliverablesCount: selectedProject.deliverablesCount,
                          waitingReason: undefined,
                        },
                        `Marked ${selectedProject.code} as Delivered.`,
                      )
                    }
                  >
                    Mark as Delivered
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      updateProject(
                        selectedProject.id,
                        { status: 'in_progress', ballInCourt: 'team' },
                        `Reopened ${selectedProject.code} as In progress.`,
                      )
                    }
                  >
                    Reopen project
                  </Button>
                )}
              </div>
            </div>

            {canAccess('finance') && selectedInvoices.length > 0 ? (
              <div className="space-y-2 border-t border-border pt-4">
                <h3 className="text-xs font-medium tracking-[0.04em] text-text-muted uppercase">
                  Linked invoices
                </h3>
                <ul className="space-y-1.5">
                  {selectedInvoices.map((inv) => (
                    <li key={inv.id}>
                      <Link
                        to={`/finance?focus=${encodeURIComponent(inv.number)}`}
                        className="flex items-center justify-between rounded-sm border border-border bg-surface-subtle/60 px-3 py-2 text-xs transition-colors hover:border-border-strong hover:bg-surface-hover"
                      >
                        <span className="font-mono text-text-primary">{inv.number}</span>
                        <span className="text-text-secondary">
                          {formatCurrency(inv.amount, inv.currency)} · {inv.status}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {canAccess('hiring') && selectedHiring.length > 0 ? (
              <div className="space-y-2 border-t border-border pt-4">
                <h3 className="text-xs font-medium tracking-[0.04em] text-text-muted uppercase">
                  Linked staffing needs
                </h3>
                <ul className="space-y-1.5">
                  {selectedHiring.map((role) => (
                    <li key={role.id}>
                      <Link
                        to="/hiring"
                        className="flex items-center justify-between rounded-sm border border-border bg-surface-subtle/60 px-3 py-2 text-xs transition-colors hover:border-border-strong hover:bg-surface-hover"
                      >
                        <span className="font-medium text-text-primary">{role.roleTitle}</span>
                        <span className="text-text-muted">{role.stage.replace('_', ' ')}</span>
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
