import type { WorkspaceDataset } from '@/types';
import { CANDIDATES } from './candidates';
import { CLIENTS } from './clients';
import { HIRING_REQUIREMENTS } from './hiring';
import { INVOICES } from './invoices';
import { CLIENT_MESSAGES } from './messages';
import { PROJECTS } from './projects';
import { SALES_OPPORTUNITIES } from './sales';
import { TEAM_MEMBERS } from './team';

/**
 * Deterministic anchor timestamp matching assignment context so overdue,
 * due-today, and relative timestamps behave consistently in every demo.
 */
export const WORKSPACE_REFERENCE_DATE = '2026-12-19T11:15:00+05:30';

export const workspaceDataset: WorkspaceDataset = {
  referenceDate: WORKSPACE_REFERENCE_DATE,
  team: TEAM_MEMBERS,
  clients: CLIENTS,
  projects: PROJECTS,
  invoices: INVOICES,
  sales: SALES_OPPORTUNITIES,
  hiring: HIRING_REQUIREMENTS,
  messages: CLIENT_MESSAGES,
};

export {
  CANDIDATES,
  CLIENT_MESSAGES,
  CLIENTS,
  HIRING_REQUIREMENTS,
  INVOICES,
  PROJECTS,
  SALES_OPPORTUNITIES,
  TEAM_MEMBERS,
};
