import type { CurrencyCode } from '@/types';
import { formatCurrency } from './currency';

/**
 * Formats separate currency totals safely without mixing INR and USD into a single sum.
 */
export function formatMultiCurrencyTotals(
  entries: Array<{ amount: number; currency: CurrencyCode }>,
): string {
  const totals: Partial<Record<CurrencyCode, number>> = {};
  for (const entry of entries) {
    totals[entry.currency] = (totals[entry.currency] ?? 0) + entry.amount;
  }
  const parts: string[] = [];
  if (totals.INR) parts.push(formatCurrency(totals.INR, 'INR'));
  if (totals.USD) parts.push(formatCurrency(totals.USD, 'USD'));
  return parts.length > 0 ? parts.join(' + ') : formatCurrency(0, 'INR');
}
