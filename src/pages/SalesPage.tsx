import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  RotateCcw,
  Search,
  TrendingUp,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { workspaceDataset } from '@/data';
import type { BallInCourt, SalesOpportunity, SalesStage } from '@/types';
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
  formatMultiCurrencyTotals,
  formatRelativeDay,
  formatShortDate,
  getClientById,
  getTeamMemberById,
  isDueToday,
  isOverdue,
} from '@/utils';

const STAGE_LABELS: Record<SalesStage, string> = {
  discovery: 'Discovery',
  proposal_sent: 'Proposal sent',
  negotiation: 'Negotiation',
  paused: 'Paused',
  won: 'Won',
};

const STAGE_TONES: Record<SalesStage, StatusTagTone> = {
  discovery: 'neutral',
  proposal_sent: 'review',
  negotiation: 'progress',
  paused: 'blocked',
  won: 'done',
};

export function SalesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const focusParam = searchParams.get('focus') ?? '';

  const [opportunities, setOpportunities] = useState<SalesOpportunity[]>(
    () => workspaceDataset.sales,
  );
  const [query, setQuery] = useState('');
  const [stageTab, setStageTab] = useState<'all' | SalesStage>('all');
  const [ownershipTab, setOwnershipTab] = useState<'all' | BallInCourt>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [simulatedNotice, setSimulatedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!focusParam) return;
    const match = opportunities.find(
      (s) => s.code.toLowerCase() === focusParam.toLowerCase() || s.id === focusParam,
    );
    if (match) {
      setSelectedId(match.id);
      setQuery(match.code);
    }
  }, [focusParam]); // eslint-disable-line react-hooks/exhaustive-deps

  const metrics = useMemo(() => {
    const open = opportunities.filter((s) => s.stage !== 'won' && s.stage !== 'paused');
    const weighted = open.map((s) => ({
      amount: Math.round((s.estimatedValue * s.probabilityPercent) / 100),
      currency: s.currency,
    }));
    const followUpsDue = open.filter(
      (s) =>
        isOverdue(s.nextStepDueDate, workspaceDataset.referenceDate) ||
        isDueToday(s.nextStepDueDate, workspaceDataset.referenceDate),
    );
    const awaitingClient = open.filter((s) => s.ballInCourt === 'client');
    return {
      openCount: open.length,
      pipelineTotal: formatMultiCurrencyTotals(
        open.map((s) => ({ amount: s.estimatedValue, currency: s.currency })),
      ),
      weightedTotal: formatMultiCurrencyTotals(weighted),
      followUpsDueCount: followUpsDue.length,
      awaitingClientCount: awaitingClient.length,
    };
  }, [opportunities]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return opportunities
      .filter((opp) => {
        if (stageTab !== 'all' && opp.stage !== stageTab) return false;
        if (ownershipTab !== 'all' && opp.ballInCourt !== ownershipTab) return false;
        if (!q) return true;
        const owner = getTeamMemberById(workspaceDataset, opp.ownerId);
        return (
          opp.title.toLowerCase().includes(q) ||
          opp.code.toLowerCase().includes(q) ||
          opp.prospectName.toLowerCase().includes(q) ||
          (owner?.name.toLowerCase().includes(q) ?? false)
        );
      })
      .sort(
        (a, b) =>
          new Date(a.nextStepDueDate).getTime() - new Date(b.nextStepDueDate).getTime(),
      );
  }, [opportunities, stageTab, ownershipTab, query]);

  const selectedOpp = useMemo(
    () => opportunities.find((s) => s.id === selectedId) ?? null,
    [opportunities, selectedId],
  );
  const selectedClient = selectedOpp?.clientId
    ? getClientById(workspaceDataset, selectedOpp.clientId)
    : undefined;
  const selectedOwner = selectedOpp
    ? getTeamMemberById(workspaceDataset, selectedOpp.ownerId)
    : undefined;

  const clearFilters = () => {
    setQuery('');
    setStageTab('all');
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

  const updateOpp = (id: string, patch: Partial<SalesOpportunity>, notice: string) => {
    setOpportunities((prev) =>
      prev.map((opp) => (opp.id === id ? { ...opp, ...patch } : opp)),
    );
    setSimulatedNotice(notice);
  };

  const hasChanges = opportunities !== workspaceDataset.sales;

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Modules' }, { label: 'Sales' }]}
        eyebrow="Pipeline module · Studio Lead only"
        title="Sales"
        subtitle="Retainer renewals, expansions, and new client proposals linked to active studio accounts."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {hasChanges ? (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={() => {
                  setOpportunities(workspaceDataset.sales);
                  setSimulatedNotice(null);
                }}
              >
                Reset demo edits
              </Button>
            ) : null}
            <StatusTag tone="neutral">
              <span className="font-mono tabular-nums">{opportunities.length}</span> opportunities
            </StatusTag>
          </div>
        }
      />

      {simulatedNotice ? (
        <Alert tone="info" title="Simulated pipeline update" onDismiss={() => setSimulatedNotice(null)}>
          {simulatedNotice} Forecast metrics updated dynamically.
        </Alert>
      ) : null}

      <section
        aria-label="Sales summary"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Active pipeline"
          value={metrics.pipelineTotal}
          hint={`${metrics.openCount} open opportunit${metrics.openCount === 1 ? 'y' : 'ies'}`}
        />
        <StatCard
          label="Weighted forecast"
          value={metrics.weightedTotal}
          hint="Adjusted by deal probability"
          accent="team"
        />
        <StatCard
          label="Follow-ups due"
          value={metrics.followUpsDueCount}
          hint="Overdue or due today"
          accent="overdue"
        />
        <StatCard
          label="Awaiting client"
          value={metrics.awaitingClientCount}
          hint="Proposals & renewals out"
          accent="client"
        />
      </section>

      <Card>
        <CardHeader
          title="Opportunity pipeline"
          description="Select an opportunity to inspect next steps, close dates, and simulated stage actions."
          action={
            <StatusTag tone="neutral">
              <span className="font-mono tabular-nums">{filtered.length}</span> shown
            </StatusTag>
          }
        />

        <div className="mt-3 space-y-4">
          <Tabs
            ariaLabel="Filter opportunities by stage"
            variant="underline"
            value={stageTab}
            onChange={(id) => setStageTab(id as 'all' | SalesStage)}
            items={[
              { id: 'all', label: 'All', count: opportunities.length },
              ...(['negotiation', 'proposal_sent', 'discovery', 'won', 'paused'] as SalesStage[]).map(
                (st) => ({
                  id: st,
                  label: STAGE_LABELS[st],
                  count: opportunities.filter((s) => s.stage === st).length,
                }),
              ),
            ]}
          />

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <Tabs
              ariaLabel="Filter opportunities by ownership"
              variant="segmented"
              value={ownershipTab}
              onChange={(id) => setOwnershipTab(id as 'all' | BallInCourt)}
              items={[
                { id: 'all', label: 'All owners' },
                { id: 'team', label: 'On team' },
                { id: 'client', label: 'On client' },
              ]}
            />
            <Input
              aria-label="Search opportunities"
              containerClassName="w-full md:w-72"
              placeholder="Search deal, client, owner…"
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
                    <TableHeaderCell>Opportunity</TableHeaderCell>
                    <TableHeaderCell>Client / Prospect</TableHeaderCell>
                    <TableHeaderCell>Stage</TableHeaderCell>
                    <TableHeaderCell>Owner</TableHeaderCell>
                    <TableHeaderCell>Ownership</TableHeaderCell>
                    <TableHeaderCell>Next follow-up</TableHeaderCell>
                    <TableHeaderCell className="text-right">Est. value</TableHeaderCell>
                  </TableHead>
                  <TableBody>
                    {filtered.map((opp) => {
                      const owner = getTeamMemberById(workspaceDataset, opp.ownerId);
                      const overdue =
                        opp.stage !== 'won' &&
                        opp.stage !== 'paused' &&
                        isOverdue(opp.nextStepDueDate, workspaceDataset.referenceDate);
                      return (
                        <TableRow
                          key={opp.id}
                          interactive
                          selected={selectedId === opp.id}
                          onActivate={() => setSelectedId(opp.id)}
                          tone={
                            overdue
                              ? 'overdue'
                              : opp.ballInCourt === 'client'
                                ? 'client'
                                : opp.ballInCourt === 'team'
                                  ? 'team'
                                  : 'default'
                          }
                        >
                          <TableCell className="min-w-[240px]">
                            <p className="font-mono text-[10.5px] text-text-muted">
                              {opp.code} · {opp.type} · {opp.probabilityPercent}%
                            </p>
                            <p className="font-medium text-text-primary">{opp.title}</p>
                          </TableCell>
                          <TableCell className="text-xs text-text-secondary whitespace-nowrap">
                            {opp.prospectName}
                          </TableCell>
                          <TableCell>
                            <StatusTag tone={STAGE_TONES[opp.stage]} dot>
                              {STAGE_LABELS[opp.stage]}
                            </StatusTag>
                          </TableCell>
                          <TableCell className="text-xs text-text-secondary whitespace-nowrap">
                            {owner?.name ?? 'Studio'}
                          </TableCell>
                          <TableCell>
                            <BallInCourtBadge value={opp.ballInCourt} compact />
                          </TableCell>
                          <TableCell className="whitespace-nowrap">
                            <p
                              className={`font-mono text-xs tabular-nums ${
                                overdue ? 'font-medium text-overdue-fg' : 'text-text-secondary'
                              }`}
                            >
                              {formatRelativeDay(
                                opp.nextStepDueDate,
                                workspaceDataset.referenceDate,
                              )}
                            </p>
                            <p className="font-mono text-[10.5px] text-text-muted">
                              {formatShortDate(opp.nextStepDueDate)}
                            </p>
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs font-medium text-text-primary tabular-nums whitespace-nowrap">
                            {formatCurrency(opp.estimatedValue, opp.currency)}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </TableContainer>
              </div>

              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:hidden">
                {filtered.map((opp) => (
                  <button
                    key={opp.id}
                    type="button"
                    onClick={() => setSelectedId(opp.id)}
                    className="rounded-sm border border-border bg-surface p-3.5 text-left transition-colors hover:bg-surface-hover"
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-text-muted">
                      <span>{opp.code} · {opp.type}</span>
                      <span className="font-medium text-text-primary tabular-nums">
                        {formatCurrency(opp.estimatedValue, opp.currency)}
                      </span>
                    </div>
                    <p className="mt-1 font-medium text-text-primary">{opp.title}</p>
                    <p className="mt-0.5 text-xs text-text-secondary">
                      {opp.prospectName} · {formatRelativeDay(opp.nextStepDueDate, workspaceDataset.referenceDate)}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <StatusTag tone={STAGE_TONES[opp.stage]} dot>
                        {STAGE_LABELS[opp.stage]}
                      </StatusTag>
                      <BallInCourtBadge value={opp.ballInCourt} compact />
                    </div>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <EmptyState
              compact
              icon={TrendingUp}
              title="No matching opportunities"
              description="Try another query or reset stage and ownership filters."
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
        open={Boolean(selectedOpp)}
        onClose={closeDrawer}
        eyebrow={selectedOpp ? `${selectedOpp.code} · ${selectedOpp.type}` : undefined}
        title={selectedOpp?.title ?? ''}
        subtitle={
          selectedOpp
            ? `${selectedOpp.prospectName} · ${formatCurrency(selectedOpp.estimatedValue, selectedOpp.currency)} (${selectedOpp.probabilityPercent}%)`
            : undefined
        }
        badges={
          selectedOpp ? (
            <>
              <StatusTag tone={STAGE_TONES[selectedOpp.stage]} dot>
                {STAGE_LABELS[selectedOpp.stage]}
              </StatusTag>
              <BallInCourtBadge value={selectedOpp.ballInCourt} />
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
                  Open client meeting prep
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={closeDrawer}>
                Close
              </Button>
            </div>
          ) : (
            <div className="flex justify-end">
              <Button variant="ghost" size="sm" onClick={closeDrawer}>
                Close
              </Button>
            </div>
          )
        }
      >
        {selectedOpp ? (
          <>
            <Alert tone={selectedOpp.ballInCourt === 'client' ? 'accent' : 'warning'} title="Next step">
              {selectedOpp.nextStep}
            </Alert>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <Card variant="subtle" className="p-3">
                <p className="text-[11px] text-text-muted uppercase">Follow-up due</p>
                <p className="mt-1 font-mono text-text-primary">
                  {formatShortDate(selectedOpp.nextStepDueDate)}
                </p>
              </Card>
              <Card variant="subtle" className="p-3">
                <p className="text-[11px] text-text-muted uppercase">Expected close</p>
                <p className="mt-1 font-mono text-text-primary">
                  {formatShortDate(selectedOpp.expectedCloseDate)}
                </p>
              </Card>
            </div>

            <div className="space-y-1 border-t border-border pt-4 text-xs text-text-secondary">
              <p>
                <span className="font-medium text-text-primary">Owner:</span>{' '}
                {selectedOwner?.name} ({selectedOwner?.title})
              </p>
              <p>
                <span className="font-medium text-text-primary">Account link:</span>{' '}
                {selectedClient ? `${selectedClient.name} (${selectedClient.code})` : 'New prospect (not yet onboarded)'}
              </p>
            </div>

            <div className="space-y-2 border-t border-border pt-4">
              <h3 className="text-xs font-medium tracking-[0.04em] text-text-muted uppercase">
                Simulated pipeline actions (session only)
              </h3>
              <div className="flex flex-wrap gap-2">
                {selectedOpp.stage !== 'won' ? (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() =>
                      updateOpp(
                        selectedOpp.id,
                        { stage: 'won', probabilityPercent: 100, ballInCourt: 'none' },
                        `Marked ${selectedOpp.code} as Won (100% probability).`,
                      )
                    }
                  >
                    Mark as Won
                  </Button>
                ) : null}
                {selectedOpp.ballInCourt === 'team' ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      updateOpp(
                        selectedOpp.id,
                        {
                          stage: 'proposal_sent',
                          ballInCourt: 'client',
                          nextStepDueDate: '2026-12-23',
                        },
                        `Logged follow-up for ${selectedOpp.code}; now Waiting on client.`,
                      )
                    }
                  >
                    Log follow-up sent
                  </Button>
                ) : null}
              </div>
            </div>
          </>
        ) : null}
      </DetailDrawer>
    </div>
  );
}
