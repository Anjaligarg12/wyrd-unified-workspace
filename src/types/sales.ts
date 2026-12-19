import type { BallInCourt, CurrencyCode, ISODateString, Priority } from './common';

export type SalesStage =
  | 'discovery'
  | 'proposal_sent'
  | 'negotiation'
  | 'won'
  | 'paused';

export type OpportunityType = 'Expansion' | 'Renewal' | 'New Client';

export interface SalesOpportunity {
  id: string;
  code: string;
  title: string;
  clientId?: string;
  prospectName: string;
  type: OpportunityType;
  stage: SalesStage;
  priority: Priority;
  ballInCourt: BallInCourt;
  ownerId: string;
  estimatedValue: number;
  currency: CurrencyCode;
  probabilityPercent: number;
  expectedCloseDate: ISODateString;
  nextStep: string;
  nextStepDueDate: ISODateString;
}
