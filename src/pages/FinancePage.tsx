import { ReceiptText } from 'lucide-react';
import { workspaceDataset } from '@/data';
import {
  BallInCourtBadge,
  Card,
  CardHeader,
  EmptyState,
  PageHeader,
  StatusTag,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@/components/ui';
import { formatCurrency, getClientById } from '@/utils';

export function FinancePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Modules' }, { label: 'Finance' }]}
        eyebrow="Finance module · Studio Lead only"
        title="Finance"
        subtitle="Built with the shared Breadcrumbs, Card, TableRow, StatusTag, and EmptyState component families."
        actions={
          <StatusTag tone="neutral">
            <span className="font-mono tabular-nums">
              {workspaceDataset.invoices.length}
            </span>{' '}
            invoices
          </StatusTag>
        }
      />

      <Card>
        <CardHeader
          title="Linked invoice records"
          description="Overdue receivables and draft milestones across studio clients."
        />
        <div className="mt-4">
          <TableContainer>
            <TableHead>
              <TableHeaderCell>Invoice</TableHeaderCell>
              <TableHeaderCell>Client</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>Ownership</TableHeaderCell>
              <TableHeaderCell className="text-right">Amount</TableHeaderCell>
            </TableHead>
            <TableBody>
              {workspaceDataset.invoices.map((invoice) => {
                const client = getClientById(workspaceDataset, invoice.clientId);
                const statusTone =
                  invoice.status === 'paid'
                    ? 'done'
                    : invoice.status === 'overdue'
                      ? 'overdue'
                      : invoice.status === 'sent'
                        ? 'review'
                        : 'neutral';
                return (
                  <TableRow
                    key={invoice.id}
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
                    <TableCell className="font-mono text-xs text-text-primary">
                      {invoice.number}
                    </TableCell>
                    <TableCell className="text-text-secondary">
                      {client?.name ?? invoice.clientId}
                    </TableCell>
                    <TableCell>
                      <StatusTag tone={statusTone} dot>
                        {invoice.status}
                      </StatusTag>
                    </TableCell>
                    <TableCell>
                      <BallInCourtBadge value={invoice.ballInCourt} compact />
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs text-text-primary tabular-nums">
                      {formatCurrency(invoice.amount, invoice.currency)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </TableContainer>
        </div>
      </Card>

      <EmptyState
        compact
        icon={ReceiptText}
        title="Receivables aging & actions arrive in Milestone 3"
        description="Cashflow breakdowns, invoice reminders, and linked project billing views will build directly on this shell."
      />
    </div>
  );
}
