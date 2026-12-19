import type { BallInCourt, CurrencyCode, ISODateString } from './common';

export type InvoiceStatus = 'draft' | 'sent' | 'overdue' | 'paid';

export interface Invoice {
  id: string;
  number: string;
  clientId: string;
  projectIds: string[];
  amount: number;
  currency: CurrencyCode;
  status: InvoiceStatus;
  ballInCourt: BallInCourt;
  issuedDate: ISODateString;
  dueDate: ISODateString;
  paidDate?: ISODateString;
  milestoneLabel: string;
  notes?: string;
}
