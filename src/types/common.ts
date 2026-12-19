export type ModuleId =
  | 'home'
  | 'projects'
  | 'clients'
  | 'finance'
  | 'hiring'
  | 'sales'
  | 'design-system';

/**
 * Core Wyrd workspace concept distinguishing responsibility across modules:
 * - 'client': blocked/waiting on client feedback, approval, assets, or payment.
 * - 'team':   action currently owed by our internal studio team.
 * - 'none':   no pending blocker (complete, archival, or informational).
 */
export type BallInCourt = 'client' | 'team' | 'none';

export type Priority = 'high' | 'medium' | 'low';

export type CurrencyCode = 'INR' | 'USD';

export type ISODateString = string;
