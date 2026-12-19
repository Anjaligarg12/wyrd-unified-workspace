import { ReceiptText } from 'lucide-react';
import { workspaceDataset } from '@/data';
import {
  Badge,
  BallInCourtBadge,
  Card,
  CardHeader,
  EmptyState,
  PageHeader,
} from '@/components/ui';
import { formatCurrency, getClientById } from '@/utils';

export function FinancePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Finance module · Studio Lead only"
        title="Finance"
        subtitle="Foundation shell wired to typed invoice records linked by clientId and projectIds."
        actions={
          <Badge tone="neutral">
            <span className="font-mono tabular-nums">
              {workspaceDataset.invoices.length}
            </span>{' '}
            invoices
          </Badge>
        }
      />

      <Card>
        <CardHeader
          title="Linked invoice records"
          description="Overdue receivables and draft milestones across studio clients."
        />
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-border text-[11px] font-medium tracking-[0.04em] text-text-muted uppercase">
                <th className="py-2.5 pr-4">Invoice</th>
                <th className="py-2.5 pr-4">Client</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 pr-4">Ownership</th>
                <th className="py-2.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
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
                  <tr key={invoice.id} className="hover:bg-surface-hover">
                    <td className="py-2.5 pr-4 font-mono text-xs text-text-primary">
                      {invoice.number}
                    </td>
                    <td className="py-2.5 pr-4 text-text-secondary">
                      {client?.name ?? invoice.clientId}
                    </td>
                    <td className="py-2.5 pr-4">
                      <Badge tone={statusTone}>{invoice.status}</Badge>
                    </td>
                    <td className="py-2.5 pr-4">
                      <BallInCourtBadge value={invoice.ballInCourt} compact />
                    </td>
                    <td className="py-2.5 text-right font-mono text-xs text-text-primary tabular-nums">
                      {formatCurrency(invoice.amount, invoice.currency)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <EmptyState
        icon={ReceiptText}
        title="Receivables aging & actions arrive in Milestone 3"
        description="Cashflow breakdowns, invoice reminders, and linked project billing views will build directly on this typed foundation."
      />
    </div>
  );
}
