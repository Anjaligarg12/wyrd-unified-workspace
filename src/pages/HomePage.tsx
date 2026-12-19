import { useMemo, useRef, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Search,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BUSINESS_MODULES } from '@/config/modules';
import { useRole } from '@/context/RoleContext';
import { workspaceDataset } from '@/data';
import {
  Alert,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Input,
  PageHeader,
  StatCard,
  StatusTag,
  TableBody,
  TableContainer,
  TableHead,
  TableHeaderCell,
  Tabs,
} from '@/components/ui';
import {
  AttentionMobileCard,
  AttentionTableRow,
} from '@/components/home/AttentionRow';
import { ModuleSummaryLedger } from '@/components/home/ModuleSummaryLedger';
import type { BusinessModuleId } from '@/types';
import {
  formatFullDate,
  getModuleAttentionSummaries,
  getUnifiedAttentionItems,
  isFinanceOnlyMessage,
} from '@/utils';

type ScopeFilter = 'all' | 'overdue' | 'today' | 'team' | 'client';

export function HomePage() {
  const { canAccess, currentUser } = useRole();
  const [moduleFilter, setModuleFilter] = useState<'all' | BusinessModuleId>('all');
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const feedRef = useRef<HTMLDivElement | null>(null);

  // Derive accessible modules and attention items strictly from live typed data + centralized role permissions
  const accessibleAttentionItems = useMemo(
    () => getUnifiedAttentionItems(workspaceDataset, canAccess),
    [canAccess],
  );

  const moduleSummaries = useMemo(
    () =>
      getModuleAttentionSummaries(
        workspaceDataset,
        accessibleAttentionItems,
      ).filter((summary) => canAccess(summary.module)),
    [accessibleAttentionItems, canAccess],
  );

  // Summary metrics derived directly from accessibleAttentionItems (never hardcoded)
  const overdueItems = accessibleAttentionItems.filter((item) => item.isOverdue);
  const dueTodayItems = accessibleAttentionItems.filter((item) => item.isDueToday);
  const waitingOnTeamCount = accessibleAttentionItems.filter(
    (item) => item.ballInCourt === 'team',
  ).length;
  const waitingOnClientCount = accessibleAttentionItems.filter(
    (item) => item.ballInCourt === 'client',
  ).length;
  const dueSoonAndOverdueCount = accessibleAttentionItems.filter(
    (item) => item.isOverdue || item.isDueToday,
  ).length;
  const unreadMessagesCount = workspaceDataset.messages.filter(
    (msg) =>
      canAccess('clients') &&
      msg.unread &&
      (canAccess('finance') || !isFinanceOnlyMessage(msg.senderRole, msg.subject)),
  ).length;

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return accessibleAttentionItems.filter((item) => {
      if (moduleFilter !== 'all' && item.module !== moduleFilter) return false;
      if (scopeFilter === 'overdue' && !item.isOverdue) return false;
      if (scopeFilter === 'today' && !item.isDueToday) return false;
      if (scopeFilter === 'team' && item.ballInCourt !== 'team') return false;
      if (scopeFilter === 'client' && item.ballInCourt !== 'client') return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.nextAction.toLowerCase().includes(q) ||
        item.ownerName.toLowerCase().includes(q) ||
        (item.code?.toLowerCase().includes(q) ?? false) ||
        (item.clientName?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [accessibleAttentionItems, moduleFilter, scopeFilter, searchQuery]);

  const firstName = currentUser.name.split(' ')[0];
  const topOverdue = overdueItems[0];

  const hasActiveFilters =
    moduleFilter !== 'all' || scopeFilter !== 'all' || searchQuery.trim() !== '';

  const resetFilters = () => {
    setModuleFilter('all');
    setScopeFilter('all');
    setSearchQuery('');
  };

  const applyModuleAndScroll = (mod: BusinessModuleId) => {
    setModuleFilter(mod);
    setScopeFilter('all');
    feedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const moduleTabs = [
    {
      id: 'all',
      label: 'All modules',
      count: accessibleAttentionItems.length,
    },
    ...BUSINESS_MODULES.filter((mod) => canAccess(mod.id)).map((mod) => ({
      id: mod.id,
      label: mod.label,
      count: accessibleAttentionItems.filter((item) => item.module === mod.id)
        .length,
    })),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Workspace' }, { label: 'Home' }]}
        eyebrow="Morning briefing · What needs attention today"
        title={`Good morning, ${firstName}`}
        subtitle={`${overdueItems.length} overdue, ${dueTodayItems.length} due today, and ${unreadMessagesCount} unread client ${unreadMessagesCount === 1 ? 'message' : 'messages'} across ${moduleSummaries.length} accessible modules.`}
        actions={
          <StatusTag
            tone="accent"
            size="md"
            icon={<CalendarClock className="h-3.5 w-3.5" />}
          >
            Ref. {formatFullDate(workspaceDataset.referenceDate)}
          </StatusTag>
        }
      />

      {/* Highest-urgency banner */}
      {topOverdue ? (
        <Alert
          tone="danger"
          title={`${overdueItems.length} overdue ${overdueItems.length === 1 ? 'item requires' : 'items require'} attention first`}
          action={
            <div className="flex flex-wrap gap-2">
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  setModuleFilter('all');
                  setScopeFilter('overdue');
                  feedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                Show overdue ({overdueItems.length})
              </Button>
              <Link to={topOverdue.route}>
                <Button variant="secondary" size="sm">
                  Open {topOverdue.code ?? 'top item'}
                </Button>
              </Link>
            </div>
          }
        >
          Most urgent: <strong>{topOverdue.code ? `${topOverdue.code} · ` : ''}{topOverdue.title}</strong> ({topOverdue.metaLabel}).
        </Alert>
      ) : null}

      {/* Interactive derived summary metrics */}
      <section
        aria-label="Daily attention metrics"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <button
          type="button"
          onClick={() => setScopeFilter(scopeFilter === 'today' ? 'all' : 'today')}
          className="text-left rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <StatCard
            label="Overdue & due today"
            value={dueSoonAndOverdueCount}
            hint={`${overdueItems.length} overdue · ${dueTodayItems.length} due today`}
            className="h-full transition-colors hover:border-border-strong hover:bg-surface-hover"
          />
        </button>

        <button
          type="button"
          onClick={() => setScopeFilter(scopeFilter === 'overdue' ? 'all' : 'overdue')}
          className="text-left rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <StatCard
            label="Overdue"
            value={overdueItems.length}
            hint="Past reference date deadline"
            accent="overdue"
            className="h-full transition-colors hover:border-border-strong hover:bg-surface-hover"
          />
        </button>

        <button
          type="button"
          onClick={() => setScopeFilter(scopeFilter === 'team' ? 'all' : 'team')}
          className="text-left rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <StatCard
            label="Waiting on team"
            value={waitingOnTeamCount}
            hint="Actions owed by Wyrd"
            accent="team"
            className="h-full transition-colors hover:border-border-strong hover:bg-surface-hover"
          />
        </button>

        <button
          type="button"
          onClick={() => setScopeFilter(scopeFilter === 'client' ? 'all' : 'client')}
          className="text-left rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <StatCard
            label="Waiting on client"
            value={waitingOnClientCount}
            hint="Approvals, assets, payments"
            accent="client"
            className="h-full transition-colors hover:border-border-strong hover:bg-surface-hover"
          />
        </button>
      </section>

      {/* Primary unified attention feed */}
      <div ref={feedRef} className="scroll-mt-16">
        <Card>
          <CardHeader
            title="Unified attention feed"
            description="Ordered by urgency and due date across all accessible modules."
            action={
              <div className="flex flex-wrap items-center gap-2">
                {hasActiveFilters ? (
                  <Button variant="ghost" size="sm" onClick={resetFilters}>
                    Reset
                  </Button>
                ) : null}
                <StatusTag tone="neutral">
                  <span className="font-mono tabular-nums">
                    {filteredItems.length}
                  </span>{' '}
                  of {accessibleAttentionItems.length}
                </StatusTag>
              </div>
            }
          />

          <div className="mt-3 space-y-4">
            <Tabs
              ariaLabel="Filter attention feed by module"
              variant="underline"
              value={moduleFilter}
              onChange={(id) => setModuleFilter(id as 'all' | BusinessModuleId)}
              items={moduleTabs}
            />

            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <Tabs
                ariaLabel="Filter attention feed by urgency or ownership"
                variant="segmented"
                value={scopeFilter}
                onChange={(id) => setScopeFilter(id as ScopeFilter)}
                items={[
                  { id: 'all', label: 'All' },
                  { id: 'overdue', label: 'Overdue', count: overdueItems.length },
                  { id: 'today', label: 'Today', count: dueTodayItems.length },
                  { id: 'team', label: 'On team', count: waitingOnTeamCount },
                  { id: 'client', label: 'On client', count: waitingOnClientCount },
                ]}
              />

              <Input
                aria-label="Search attention items"
                containerClassName="w-full md:w-72"
                placeholder="Search title, client, code, owner…"
                leftIcon={<Search className="h-3.5 w-3.5" />}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onClear={() => setSearchQuery('')}
              />
            </div>

            {filteredItems.length > 0 ? (
              <>
                {/* Desktop table */}
                <div className="hidden lg:block">
                  <TableContainer>
                    <TableHead>
                      <TableHeaderCell>Item &amp; next action</TableHeaderCell>
                      <TableHeaderCell>Module</TableHeaderCell>
                      <TableHeaderCell>Owner</TableHeaderCell>
                      <TableHeaderCell>Ownership</TableHeaderCell>
                      <TableHeaderCell>Deadline</TableHeaderCell>
                      <TableHeaderCell>Status</TableHeaderCell>
                      <TableHeaderCell className="pr-0 text-right">
                        Action
                      </TableHeaderCell>
                    </TableHead>
                    <TableBody>
                      {filteredItems.map((item) => (
                        <AttentionTableRow key={item.id} item={item} />
                      ))}
                    </TableBody>
                  </TableContainer>
                </div>

                {/* Tablet / mobile stacked cards */}
                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:hidden">
                  {filteredItems.map((item) => (
                    <AttentionMobileCard key={item.id} item={item} />
                  ))}
                </div>
              </>
            ) : (
              <EmptyState
                icon={CheckCircle2}
                title="Nothing matches these filters"
                description="No attention items match the selected module, ownership filter, or search query. Clear filters to return to the full daily queue."
                action={
                  <Button variant="primary" size="sm" onClick={resetFilters}>
                    Reset filters
                  </Button>
                }
              />
            )}
          </div>
        </Card>
      </div>

      {/* Compact single-surface module rollup */}
      <ModuleSummaryLedger
        summaries={moduleSummaries}
        onFilterModule={applyModuleAndScroll}
      />
    </div>
  );
}
