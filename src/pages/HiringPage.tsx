import { useMemo, useState } from 'react';
import {
  Briefcase,
  Calendar,
  RotateCcw,
  Search,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { CANDIDATES, workspaceDataset } from '@/data';
import type { Candidate, CandidateStatus } from '@/types';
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
  formatDateTime,
  formatShortDate,
  getClientById,
  getTeamMemberById,
} from '@/utils';

const CANDIDATE_TONES: Record<CandidateStatus, StatusTagTone> = {
  portfolio_review: 'neutral',
  interview_scheduled: 'progress',
  pending_decision: 'overdue',
  offer_extended: 'review',
  approved: 'done',
  on_hold: 'neutral',
};

const CANDIDATE_LABELS: Record<CandidateStatus, string> = {
  portfolio_review: 'Portfolio review',
  interview_scheduled: 'Interview scheduled',
  pending_decision: 'Pending decision',
  offer_extended: 'Offer extended',
  approved: 'Approved',
  on_hold: 'On hold',
};

export function HiringPage() {
  const [viewTab, setViewTab] = useState<'roles' | 'candidates' | 'interviews'>('roles');
  const [query, setQuery] = useState('');
  const [candidates, setCandidates] = useState<Candidate[]>(() => CANDIDATES);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [simulatedNotice, setSimulatedNotice] = useState<string | null>(null);

  const openRoles = workspaceDataset.hiring.filter((h) => h.stage !== 'filled');
  const pendingDecisions = candidates.filter((c) => c.decisionNeeded);
  const scheduledInterviews = candidates
    .filter((c) => c.interviewAt)
    .sort((a, b) => new Date(a.interviewAt!).getTime() - new Date(b.interviewAt!).getTime());

  const filteredRoles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return workspaceDataset.hiring.filter((role) => {
      if (!q) return true;
      return (
        role.roleTitle.toLowerCase().includes(q) ||
        role.code.toLowerCase().includes(q) ||
        role.department.toLowerCase().includes(q)
      );
    });
  }, [query]);

  const filteredCandidates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return candidates.filter((cand) => {
      if (!q) return true;
      const role = workspaceDataset.hiring.find((r) => r.id === cand.roleId);
      return (
        cand.name.toLowerCase().includes(q) ||
        cand.code.toLowerCase().includes(q) ||
        (role?.roleTitle.toLowerCase().includes(q) ?? false)
      );
    });
  }, [candidates, query]);

  const selectedCandidate = useMemo(
    () => candidates.find((c) => c.id === selectedCandidateId) ?? null,
    [candidates, selectedCandidateId],
  );
  const selectedRole = selectedCandidate
    ? workspaceDataset.hiring.find((r) => r.id === selectedCandidate.roleId)
    : undefined;
  const selectedInterviewer = selectedCandidate
    ? getTeamMemberById(workspaceDataset, selectedCandidate.interviewerId)
    : undefined;

  const updateCandidate = (id: string, patch: Partial<Candidate>, notice: string) => {
    setCandidates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    );
    setSimulatedNotice(notice);
  };

  const hasChanges = candidates !== CANDIDATES;

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Modules' }, { label: 'Hiring' }]}
        eyebrow="Talent module · Studio Lead only"
        title="Hiring"
        subtitle="Open roles tied to active project demand, candidate pipeline, upcoming interviews, and pending hiring decisions."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {hasChanges ? (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={() => {
                  setCandidates(CANDIDATES);
                  setSimulatedNotice(null);
                }}
              >
                Reset demo edits
              </Button>
            ) : null}
            <StatusTag tone="neutral">
              <span className="font-mono tabular-nums">{openRoles.length}</span> open roles
            </StatusTag>
          </div>
        }
      />

      {simulatedNotice ? (
        <Alert tone="info" title="Simulated hiring decision" onDismiss={() => setSimulatedNotice(null)}>
          {simulatedNotice} Updated in local session state only.
        </Alert>
      ) : null}

      <section
        aria-label="Hiring summary"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <button
          type="button"
          onClick={() => setViewTab('roles')}
          className="text-left rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <StatCard
            label="Open roles"
            value={openRoles.length}
            hint={`${workspaceDataset.hiring.filter((h) => h.stage === 'filled').length} recently filled`}
            className="h-full transition-colors hover:border-border-strong hover:bg-surface-hover"
          />
        </button>
        <button
          type="button"
          onClick={() => setViewTab('candidates')}
          className="text-left rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <StatCard
            label="Tracked candidates"
            value={candidates.length}
            hint="In active evaluation pipeline"
            accent="team"
            className="h-full transition-colors hover:border-border-strong hover:bg-surface-hover"
          />
        </button>
        <button
          type="button"
          onClick={() => setViewTab('interviews')}
          className="text-left rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <StatCard
            label="Scheduled interviews"
            value={scheduledInterviews.length}
            hint="Linked to studio interviewers"
            accent="client"
            className="h-full transition-colors hover:border-border-strong hover:bg-surface-hover"
          />
        </button>
        <button
          type="button"
          onClick={() => setViewTab('candidates')}
          className="text-left rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <StatCard
            label="Pending decisions"
            value={pendingDecisions.length}
            hint="Awaiting approve / hold call"
            accent="overdue"
            className="h-full transition-colors hover:border-border-strong hover:bg-surface-hover"
          />
        </button>
      </section>

      <Card>
        <CardHeader
          title="Staffing & candidate pipeline"
          description="Every role links to the projects and clients creating production demand."
          action={
            <Input
              aria-label="Search hiring roles or candidates"
              containerClassName="w-full sm:w-72"
              placeholder="Search role, candidate, dept…"
              leftIcon={<Search className="h-3.5 w-3.5" />}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onClear={() => setQuery('')}
            />
          }
        />

        <div className="mt-3 space-y-4">
          <Tabs
            ariaLabel="Hiring workspace views"
            variant="underline"
            value={viewTab}
            onChange={(id) => setViewTab(id as 'roles' | 'candidates' | 'interviews')}
            items={[
              { id: 'roles', label: 'Roles & Demand', count: workspaceDataset.hiring.length },
              { id: 'candidates', label: 'Candidate Pipeline', count: candidates.length },
              { id: 'interviews', label: 'Interview Schedule', count: scheduledInterviews.length },
            ]}
          />

          {viewTab === 'roles' ? (
            filteredRoles.length > 0 ? (
              <div className="space-y-3">
                {filteredRoles.map((role) => {
                  const owner = getTeamMemberById(workspaceDataset, role.ownerId);
                  const linkedProjects = workspaceDataset.projects.filter((p) =>
                    role.relatedProjectIds.includes(p.id),
                  );
                  const linkedClients = role.relatedClientIds
                    .map((id) => getClientById(workspaceDataset, id))
                    .filter(Boolean);
                  const roleCandidates = candidates.filter((c) => c.roleId === role.id);

                  return (
                    <Card key={role.id} variant="subtle" className="p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-mono text-[11px] text-text-muted">
                            {role.code} · {role.department} · {role.employmentType} · Target{' '}
                            {formatShortDate(role.targetStartDate)}
                          </p>
                          <h3 className="mt-0.5 font-serif text-xl text-text-primary">
                            {role.roleTitle}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                            {role.summary}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusTag tone={role.stage === 'filled' ? 'done' : role.stage === 'offer' ? 'review' : 'progress'} dot>
                            {role.stage.replace('_', ' ')}
                          </StatusTag>
                          <BallInCourtBadge value={role.ballInCourt} compact />
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-text-muted">Owner: {owner?.name}</span>
                          <span className="text-border-strong">·</span>
                          <span className="font-mono text-text-secondary tabular-nums">
                            {role.activeCandidatesCount} applicants / {roleCandidates.length} shortlisted
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {linkedProjects.map((project) => (
                            <Link
                              key={project.id}
                              to={`/projects?focus=${encodeURIComponent(project.code)}`}
                            >
                              <StatusTag tone="accent">{project.code}</StatusTag>
                            </Link>
                          ))}
                          {linkedClients.map((client) =>
                            client ? (
                              <Link key={client.id} to={`/clients/${client.id}/prep`}>
                                <StatusTag tone="neutral">{client.name}</StatusTag>
                              </Link>
                            ) : null,
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                compact
                icon={Briefcase}
                title="No matching roles"
                description="Clear the search box to restore all studio hiring requirements."
                action={
                  <Button variant="secondary" size="sm" onClick={() => setQuery('')}>
                    Clear search
                  </Button>
                }
              />
            )
          ) : null}

          {viewTab === 'candidates' ? (
            filteredCandidates.length > 0 ? (
              <TableContainer>
                <TableHead>
                  <TableHeaderCell>Candidate</TableHeaderCell>
                  <TableHeaderCell>Target role</TableHeaderCell>
                  <TableHeaderCell>Interviewer</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell>Ownership</TableHeaderCell>
                  <TableHeaderCell>Interview</TableHeaderCell>
                </TableHead>
                <TableBody>
                  {filteredCandidates.map((cand) => {
                    const role = workspaceDataset.hiring.find((r) => r.id === cand.roleId);
                    const interviewer = getTeamMemberById(workspaceDataset, cand.interviewerId);
                    return (
                      <TableRow
                        key={cand.id}
                        interactive
                        selected={selectedCandidateId === cand.id}
                        onActivate={() => setSelectedCandidateId(cand.id)}
                        tone={
                          cand.decisionNeeded && cand.ballInCourt === 'team'
                            ? 'overdue'
                            : cand.ballInCourt === 'client'
                              ? 'client'
                              : 'team'
                        }
                      >
                        <TableCell>
                          <p className="font-mono text-[10.5px] text-text-muted">{cand.code}</p>
                          <p className="font-medium text-text-primary">{cand.name}</p>
                        </TableCell>
                        <TableCell className="text-xs text-text-secondary">
                          {role?.roleTitle ?? cand.roleId}
                        </TableCell>
                        <TableCell className="text-xs text-text-secondary">
                          {interviewer?.name ?? 'Studio'}
                        </TableCell>
                        <TableCell>
                          <StatusTag tone={CANDIDATE_TONES[cand.status]} dot>
                            {CANDIDATE_LABELS[cand.status]}
                          </StatusTag>
                        </TableCell>
                        <TableCell>
                          <BallInCourtBadge value={cand.ballInCourt} compact />
                        </TableCell>
                        <TableCell className="font-mono text-xs text-text-muted whitespace-nowrap">
                          {cand.interviewAt ? formatDateTime(cand.interviewAt) : 'TBD'}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </TableContainer>
            ) : (
              <EmptyState
                compact
                icon={Briefcase}
                title="No matching candidates"
                description="Try another name or role keyword."
                action={
                  <Button variant="secondary" size="sm" onClick={() => setQuery('')}>
                    Clear search
                  </Button>
                }
              />
            )
          ) : null}

          {viewTab === 'interviews' ? (
            <ul className="divide-y divide-border">
              {scheduledInterviews.map((cand) => {
                const role = workspaceDataset.hiring.find((r) => r.id === cand.roleId);
                const interviewer = getTeamMemberById(workspaceDataset, cand.interviewerId);
                return (
                  <li
                    key={cand.id}
                    className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                        <span className="font-mono text-xs font-medium text-text-primary">
                          {cand.interviewAt ? formatDateTime(cand.interviewAt) : 'TBD'}
                        </span>
                        <StatusTag tone="neutral">{cand.interviewFormat}</StatusTag>
                      </div>
                      <p className="text-sm font-medium text-text-primary">
                        {cand.name} — {role?.roleTitle}
                      </p>
                      <p className="text-xs text-text-muted">
                        Interviewer: {interviewer?.name} · {cand.location}
                      </p>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setSelectedCandidateId(cand.id)}
                    >
                      Review candidate
                    </Button>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      </Card>

      <DetailDrawer
        open={Boolean(selectedCandidate)}
        onClose={() => setSelectedCandidateId(null)}
        eyebrow={selectedCandidate ? `${selectedCandidate.code} · ${selectedCandidate.location}` : undefined}
        title={selectedCandidate?.name ?? ''}
        subtitle={
          selectedRole && selectedCandidate
            ? `${selectedRole.roleTitle} · ${selectedCandidate.experienceYears} yrs experience`
            : undefined
        }
        badges={
          selectedCandidate ? (
            <>
              <StatusTag tone={CANDIDATE_TONES[selectedCandidate.status]} dot>
                {CANDIDATE_LABELS[selectedCandidate.status]}
              </StatusTag>
              <BallInCourtBadge value={selectedCandidate.ballInCourt} />
            </>
          ) : null
        }
        footer={
          <div className="flex justify-end">
            <Button variant="ghost" size="sm" onClick={() => setSelectedCandidateId(null)}>
              Close
            </Button>
          </div>
        }
      >
        {selectedCandidate ? (
          <>
            <p className="text-[13.5px] leading-relaxed text-text-secondary">
              {selectedCandidate.summary}
            </p>

            <div className="space-y-2 border-t border-border pt-4">
              <h3 className="text-xs font-medium tracking-[0.04em] text-text-muted uppercase">
                Highlights
              </h3>
              <ul className="list-disc space-y-1 pl-4 text-xs text-text-secondary">
                {selectedCandidate.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-1 border-t border-border pt-4 text-xs text-text-secondary">
              <p>
                <span className="font-medium text-text-primary">Interviewer:</span>{' '}
                {selectedInterviewer?.name} ({selectedInterviewer?.title})
              </p>
              {selectedCandidate.interviewAt ? (
                <p>
                  <span className="font-medium text-text-primary">Session:</span>{' '}
                  {selectedCandidate.interviewFormat} · {formatDateTime(selectedCandidate.interviewAt)}
                </p>
              ) : null}
            </div>

            <div className="space-y-2 border-t border-border pt-4">
              <h3 className="text-xs font-medium tracking-[0.04em] text-text-muted uppercase">
                Simulated hiring decision (session only)
              </h3>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    updateCandidate(
                      selectedCandidate.id,
                      {
                        status: 'approved',
                        decisionNeeded: false,
                        ballInCourt: 'none',
                      },
                      `Approved ${selectedCandidate.name} to advance for ${selectedRole?.roleTitle ?? 'role'}.`,
                    )
                  }
                >
                  Approve &amp; Advance
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    updateCandidate(
                      selectedCandidate.id,
                      {
                        status: 'on_hold',
                        decisionNeeded: false,
                        ballInCourt: 'team',
                      },
                      `Placed ${selectedCandidate.name} on hold.`,
                    )
                  }
                >
                  Put on hold
                </Button>
              </div>
            </div>
          </>
        ) : null}
      </DetailDrawer>
    </div>
  );
}
