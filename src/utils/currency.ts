import type { CurrencyCode } from '@/types';

const formatters: Record<CurrencyCode, Intl.NumberFormat> = {
  INR: new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }),
  USD: new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }),
};

export function formatCurrency(amount: number, currency: CurrencyCode = 'INR'): string {
  return formatters[currency].format(amount);
}
