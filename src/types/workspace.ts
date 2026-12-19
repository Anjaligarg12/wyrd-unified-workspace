import type { TeamMember } from './auth';
import type { Client } from './client';
import type { BallInCourt, ISODateString, ModuleId, Priority } from './common';
import type { ClientMessage } from './communication';
import type { Invoice } from './finance';
import type { HiringRequirement } from './hiring';
import type { Project } from './project';
import type { SalesOpportunity } from './sales';

export type BusinessModuleId = Exclude<ModuleId, 'home' | 'design-system'>;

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
  code?: string;
  module: BusinessModuleId;
  title: string;
  subtitle: string;
  nextAction: string;
  clientId?: string;
  clientName?: string;
  ownerId?: string;
  ownerName: string;
  ownerInitials: string;
  route: string;
  ballInCourt: BallInCourt;
  priority: Priority;
  dueDate: ISODateString;
  daysDelta: number;
  urgencyScore: number;
  isOverdue: boolean;
  isDueToday: boolean;
  statusLabel: string;
  metaLabel: string;
}

export interface ModuleAttentionSummary {
  module: BusinessModuleId;
  label: string;
  route: string;
  attentionCount: number;
  overdueCount: number;
  dueTodayCount: number;
  waitingOnClientCount: number;
  waitingOnTeamCount: number;
  primaryMetric: string;
  secondaryMetric: string;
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
