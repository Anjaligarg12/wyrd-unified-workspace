import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ReceiptText,
  RotateCcw,
  Search,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { workspaceDataset } from '@/data';
import type { CurrencyCode, Invoice, InvoiceStatus } from '@/types';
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
} from '@/utils';

const STATUS_LABELS: Record<InvoiceStatus, string> = {
  overdue: 'Overdue',
  sent: 'Sent',
  draft: 'Draft',
  paid: 'Paid',
};

const STATUS_TONES: Record<InvoiceStatus, StatusTagTone> = {
  overdue: 'overdue',
  sent: 'review',
  draft: 'neutral',
  paid: 'done',
};

export function FinancePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const focusParam = searchParams.get('focus') ?? '';

  const [invoices, setInvoices] = useState<Invoice[]>(() => workspaceDataset.invoices);
  const [query, setQuery] = useState('');
  const [statusTab, setStatusTab] = useState<'all' | InvoiceStatus>('all');
  const [currencyTab, setCurrencyTab] = useState<'all' | CurrencyCode>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [simulatedNotice, setSimulatedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!focusParam) return;
    const match = invoices.find(
      (i) => i.number.toLowerCase() === focusParam.toLowerCase() || i.id === focusParam,
    );
    if (match) {
      setSelectedId(match.id);
      setQuery(match.number);
    }
  }, [focusParam]); // eslint-disable-line react-hooks/exhaustive-deps

  const metrics = useMemo(() => {
    const overdue = invoices.filter((i) => i.status === 'overdue');
    const outstanding = invoices.filter((i) => i.status === 'overdue' || i.status === 'sent');
    const paid = invoices.filter((i) => i.status === 'paid');
    const drafts = invoices.filter((i) => i.status === 'draft');
    return {
      overdueCount: overdue.length,
      overdueTotal: formatMultiCurrencyTotals(overdue),
      outstandingCount: outstanding.length,
      outstandingTotal: formatMultiCurrencyTotals(outstanding),
      paidCount: paid.length,
      paidTotal: formatMultiCurrencyTotals(paid),
      draftCount: drafts.length,
      draftTotal: formatMultiCurrencyTotals(drafts),
    };
  }, [invoices]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return invoices
      .filter((invoice) => {
        if (statusTab !== 'all' && invoice.status !== statusTab) return false;
        if (currencyTab !== 'all' && invoice.currency !== currencyTab) return false;
        if (!q) return true;
        const client = getClientById(workspaceDataset, invoice.clientId);
        return (
          invoice.number.toLowerCase().includes(q) ||
          invoice.milestoneLabel.toLowerCase().includes(q) ||
          (client?.name.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  }, [invoices, statusTab, currencyTab, query]);

  const selectedInvoice = useMemo(
    () => invoices.find((i) => i.id === selectedId) ?? null,
    [invoices, selectedId],
  );
  const selectedClient = selectedInvoice
    ? getClientById(workspaceDataset, selectedInvoice.clientId)
    : undefined;
  const selectedProjects = selectedInvoice
    ? workspaceDataset.projects.filter((p) => selectedInvoice.projectIds.includes(p.id))
    : [];

  const clearFilters = () => {
    setQuery('');
    setStatusTab('all');
    setCurrencyTab('all');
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

  const updateInvoice = (id: string, patch: Partial<Invoice>, notice: string) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, ...patch } : inv)),
    );
    setSimulatedNotice(notice);
  };

  const hasChanges = invoices !== workspaceDataset.invoices;

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Modules' }, { label: 'Finance' }]}
        eyebrow="Finance module · Studio Lead only"
        title="Finance"
        subtitle="Track invoices, outstanding balances, overdue receivables, and retainer drafts. Multi-currency totals stay separated cleanly."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {hasChanges ? (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={() => {
                  setInvoices(workspaceDataset.invoices);
                  setSimulatedNotice(null);
                }}
              >
                Reset demo edits
              </Button>
            ) : null}
            <StatusTag tone="neutral">
              <span className="font-mono tabular-nums">{invoices.length}</span> invoices
            </StatusTag>
          </div>
        }
      />

      {simulatedNotice ? (
        <Alert tone="info" title="Simulated session update" onDismiss={() => setSimulatedNotice(null)}>
          {simulatedNotice} Metrics above recalculated dynamically.
        </Alert>
      ) : null}

      <section
        aria-label="Finance summary"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <button
          type="button"
          onClick={() => setStatusTab('overdue')}
          className="text-left rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <StatCard
            label="Overdue receivables"
            value={metrics.overdueTotal}
            hint={`${metrics.overdueCount} invoice${metrics.overdueCount === 1 ? '' : 's'} past due`}
            accent="overdue"
            className="h-full text-[20px] transition-colors hover:border-border-strong hover:bg-surface-hover"
          />
        </button>
        <button
          type="button"
          onClick={() => setStatusTab('sent')}
          className="text-left rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <StatCard
            label="Outstanding balance"
            value={metrics.outstandingTotal}
            hint={`${metrics.outstandingCount} sent or overdue`}
            accent="client"
            className="h-full transition-colors hover:border-border-strong hover:bg-surface-hover"
          />
        </button>
        <button
          type="button"
          onClick={() => setStatusTab('draft')}
          className="text-left rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <StatCard
            label="Drafts queued"
            value={metrics.draftTotal}
            hint={`${metrics.draftCount} draft${metrics.draftCount === 1 ? '' : 's'} owed by team`}
            accent="team"
            className="h-full transition-colors hover:border-border-strong hover:bg-surface-hover"
          />
        </button>
        <button
          type="button"
          onClick={() => setStatusTab('paid')}
          className="text-left rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <StatCard
            label="Collected (paid)"
            value={metrics.paidTotal}
            hint={`${metrics.paidCount} settled invoice${metrics.paidCount === 1 ? '' : 's'}`}
            className="h-full transition-colors hover:border-border-strong hover:bg-surface-hover"
          />
        </button>
      </section>

      <Card>
        <CardHeader
          title="Invoice ledger"
          description="Select an invoice to view linked projects, payment notes, or run simulated billing actions."
          action={
            <StatusTag tone="neutral">
              <span className="font-mono tabular-nums">{filtered.length}</span> shown
            </StatusTag>
          }
        />

        <div className="mt-3 space-y-4">
          <Tabs
            ariaLabel="Filter invoices by status"
            variant="underline"
            value={statusTab}
            onChange={(id) => setStatusTab(id as 'all' | InvoiceStatus)}
            items={[
              { id: 'all', label: 'All', count: invoices.length },
              ...(['overdue', 'sent', 'draft', 'paid'] as InvoiceStatus[]).map((st) => ({
                id: st,
                label: STATUS_LABELS[st],
                count: invoices.filter((i) => i.status === st).length,
              })),
            ]}
          />

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <Tabs
              ariaLabel="Filter invoices by currency"
              variant="segmented"
              value={currencyTab}
              onChange={(id) => setCurrencyTab(id as 'all' | CurrencyCode)}
              items={[
                { id: 'all', label: 'All currencies' },
                { id: 'INR', label: 'INR' },
                { id: 'USD', label: 'USD' },
              ]}
            />
            <Input
              aria-label="Search invoices"
              containerClassName="w-full md:w-72"
              placeholder="Search invoice #, milestone, client…"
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
                    <TableHeaderCell>Invoice</TableHeaderCell>
                    <TableHeaderCell>Client</TableHeaderCell>
                    <TableHeaderCell>Status</TableHeaderCell>
                    <TableHeaderCell>Ownership</TableHeaderCell>
                    <TableHeaderCell>Due date</TableHeaderCell>
                    <TableHeaderCell className="text-right">Amount</TableHeaderCell>
                  </TableHead>
                  <TableBody>
                    {filtered.map((invoice) => {
                      const client = getClientById(workspaceDataset, invoice.clientId);
                      return (
                        <TableRow
                          key={invoice.id}
                          interactive
                          selected={selectedId === invoice.id}
                          onActivate={() => setSelectedId(invoice.id)}
                          tone={
                            invoice.status === 'overdue'
                              ? 'overdue'
                              : invoice.ballInCourt === 'client'
                                ? 'client'
                                : invoice.ballInCourt === 'team'
                                  ? 'team'
                                  : 'default'
                          }
                        >
                          <TableCell className="min-w-[240px]">
                            <p className="font-mono text-xs text-text-primary">
                              {invoice.number}
                            </p>
                            <p className="text-xs text-text-secondary">
                              {invoice.milestoneLabel}
                            </p>
                          </TableCell>
                          <TableCell className="text-xs text-text-secondary">
                            {client?.name ?? invoice.clientId}
                          </TableCell>
                          <TableCell>
                            <StatusTag tone={STATUS_TONES[invoice.status]} dot>
                              {STATUS_LABELS[invoice.status]}
                            </StatusTag>
                          </TableCell>
                          <TableCell>
                            <BallInCourtBadge value={invoice.ballInCourt} compact />
                          </TableCell>
                          <TableCell className="whitespace-nowrap">
                            <p
                              className={`font-mono text-xs tabular-nums ${
                                invoice.status === 'overdue'
                                  ? 'font-medium text-overdue-fg'
                                  : 'text-text-secondary'
                              }`}
                            >
                              {invoice.status === 'paid' && invoice.paidDate
                                ? `Paid ${formatShortDate(invoice.paidDate)}`
                                : formatRelativeDay(invoice.dueDate, workspaceDataset.referenceDate)}
                            </p>
                            <p className="font-mono text-[10.5px] text-text-muted">
                              Due {formatShortDate(invoice.dueDate)}
                            </p>
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs font-medium text-text-primary tabular-nums whitespace-nowrap">
                            {formatCurrency(invoice.amount, invoice.currency)}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </TableContainer>
              </div>

              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:hidden">
                {filtered.map((invoice) => {
                  const client = getClientById(workspaceDataset, invoice.clientId);
                  return (
                    <button
                      key={invoice.id}
                      type="button"
                      onClick={() => setSelectedId(invoice.id)}
                      className={`rounded-sm border border-border border-l-[3px] bg-surface p-3.5 text-left transition-colors hover:bg-surface-hover ${
                        invoice.status === 'overdue'
                          ? 'border-l-overdue-rail'
                          : invoice.ballInCourt === 'client'
                            ? 'border-l-wait-client-fg'
                            : invoice.ballInCourt === 'team'
                              ? 'border-l-wait-team-fg'
                              : 'border-l-border-strong'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-text-primary">
                          {invoice.number}
                        </span>
                        <span className="font-mono text-xs font-medium text-text-primary tabular-nums">
                          {formatCurrency(invoice.amount, invoice.currency)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-text-secondary">
                        {invoice.milestoneLabel} · {client?.name}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <StatusTag tone={STATUS_TONES[invoice.status]} dot>
                          {STATUS_LABELS[invoice.status]}
                        </StatusTag>
                        <BallInCourtBadge value={invoice.ballInCourt} compact />
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <EmptyState
              compact
              icon={ReceiptText}
              title="No matching invoices"
              description="Try adjusting status, currency, or search filters."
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
        open={Boolean(selectedInvoice)}
        onClose={closeDrawer}
        eyebrow={selectedInvoice?.number}
        title={selectedInvoice?.milestoneLabel ?? ''}
        subtitle={
          selectedClient && selectedInvoice
            ? `${selectedClient.name} · ${formatCurrency(selectedInvoice.amount, selectedInvoice.currency)}`
            : undefined
        }
        badges={
          selectedInvoice ? (
            <>
              <StatusTag tone={STATUS_TONES[selectedInvoice.status]} dot>
                {STATUS_LABELS[selectedInvoice.status]}
              </StatusTag>
              <BallInCourtBadge value={selectedInvoice.ballInCourt} />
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
          ) : null
        }
      >
        {selectedInvoice ? (
          <>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <Card variant="subtle" className="p-3">
                <p className="text-[11px] text-text-muted uppercase">Issued</p>
                <p className="mt-1 font-mono text-text-primary">
                  {formatShortDate(selectedInvoice.issuedDate)}
                </p>
              </Card>
              <Card variant="subtle" className="p-3">
                <p className="text-[11px] text-text-muted uppercase">Due date</p>
                <p
                  className={`mt-1 font-mono ${
                    selectedInvoice.status === 'overdue'
                      ? 'font-medium text-overdue-fg'
                      : 'text-text-primary'
                  }`}
                >
                  {formatShortDate(selectedInvoice.dueDate)}
                </p>
              </Card>
            </div>

            {selectedInvoice.notes ? (
              <Alert tone={selectedInvoice.status === 'overdue' ? 'danger' : 'info'}>
                {selectedInvoice.notes}
              </Alert>
            ) : null}

            <div className="space-y-2 border-t border-border pt-4">
              <h3 className="text-xs font-medium tracking-[0.04em] text-text-muted uppercase">
                Simulated billing actions (session only)
              </h3>
              <div className="flex flex-wrap gap-2">
                {selectedInvoice.status === 'draft' ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      updateInvoice(
                        selectedInvoice.id,
                        { status: 'sent', ballInCourt: 'client' },
                        `Sent ${selectedInvoice.number} to ${selectedClient?.name ?? 'client'} (ownership moved to Waiting on client).`,
                      )
                    }
                  >
                    Send invoice
                  </Button>
                ) : null}
                {(selectedInvoice.status === 'sent' || selectedInvoice.status === 'overdue') ? (
                  <>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        setSimulatedNotice(
                          `Simulated payment reminder logged for ${selectedInvoice.number} (${selectedClient?.name ?? 'client'}).`,
                        )
                      }
                    >
                      Send reminder
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() =>
                        updateInvoice(
                          selectedInvoice.id,
                          {
                            status: 'paid',
                            ballInCourt: 'none',
                            paidDate: '2026-12-19',
                          },
                          `Marked ${selectedInvoice.number} as Paid on 19 Dec 2026.`,
                        )
                      }
                    >
                      Mark as Paid
                    </Button>
                  </>
                ) : null}
                {selectedInvoice.status === 'paid' ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      updateInvoice(
                        selectedInvoice.id,
                        { status: 'sent', ballInCourt: 'client', paidDate: undefined },
                        `Reverted ${selectedInvoice.number} back to Sent.`,
                      )
                    }
                  >
                    Revert to Sent
                  </Button>
                ) : null}
              </div>
            </div>

            {selectedProjects.length > 0 ? (
              <div className="space-y-2 border-t border-border pt-4">
                <h3 className="text-xs font-medium tracking-[0.04em] text-text-muted uppercase">
                  Linked projects ({selectedProjects.length})
                </h3>
                <ul className="space-y-1.5">
                  {selectedProjects.map((project) => (
                    <li key={project.id}>
                      <Link
                        to={`/projects?focus=${encodeURIComponent(project.code)}`}
                        className="flex items-center justify-between gap-2 rounded-sm border border-border bg-surface-subtle/50 px-3 py-2 text-xs hover:border-border-strong hover:bg-surface-hover"
                      >
                        <span className="truncate font-medium text-text-primary">
                          {project.title}
                        </span>
                        <span className="font-mono text-text-muted">{project.code}</span>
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
