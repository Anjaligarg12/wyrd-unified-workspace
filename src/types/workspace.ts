import type { TeamMember } from './auth';
import type { Client } from './client';
import type { BallInCourt, ISODateString, ModuleId, Priority } from './common';
import type { ClientMessage } from './communication';
import type { Invoice } from './finance';
import type { HiringRequirement } from './hiring';
import type { Project } from './project';
import type { SalesOpportunity } from './sales';

export interface WorkspaceDataset {
  /** Deterministic reference timestamp so overdue / due-today logic stays consistent */
  referenceDate: ISODateString;
  team: TeamMember[];
  clients: Client[];
  projects: Project[];
  invoices: Invoice[];
  sales: SalesOpportunity[];
  hiring: HiringRequirement[];
  messages: ClientMessage[];
}

export interface UnifiedAttentionItem {
  id: string;
  module: Exclude<ModuleId, 'home' | 'design-system'>;
  title: string;
  subtitle: string;
  clientId?: string;
  clientName?: string;
  route: string;
  ballInCourt: BallInCourt;
  priority: Priority;
  dueDate: ISODateString;
  isOverdue: boolean;
  isDueToday: boolean;
  statusLabel: string;
  metaLabel: string;
}

export interface ClientMeetingBundle {
  client: Client;
  accountLead?: TeamMember;
  latestMessage?: ClientMessage;
  messages: ClientMessage[];
  projects: Project[];
  invoices: Invoice[];
  sales: SalesOpportunity[];
  hiring: HiringRequirement[];
  waitingOnClientCount: number;
  waitingOnTeamCount: number;
}
