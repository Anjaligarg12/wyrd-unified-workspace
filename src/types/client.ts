import type { CurrencyCode, ISODateString } from './common';

export type ClientHealth = 'healthy' | 'attention' | 'at_risk';

export type ClientTier = 'Retainer' | 'Campaign' | 'Advisory';

export interface ClientContact {
  id: string;
  name: string;
  role: string;
  email: string;
  isPrimary: boolean;
}

export interface Client {
  id: string;
  code: string;
  name: string;
  brand: string;
  industry: string;
  tier: ClientTier;
  health: ClientHealth;
  accountLeadId: string;
  currency: CurrencyCode;
  monthlyRetainer: number;
  contacts: ClientContact[];
  nextMeetingAt?: ISODateString;
  nextMeetingTitle?: string;
  summary: string;
  tags: string[];
}
