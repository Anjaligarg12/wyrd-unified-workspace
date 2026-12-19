import type { BallInCourt, ISODateString, Priority } from './common';

export type HiringStage =
  | 'sourcing'
  | 'portfolio_review'
  | 'interview'
  | 'offer'
  | 'filled';

export interface HiringRequirement {
  id: string;
  code: string;
  roleTitle: string;
  department: 'Editorial' | 'Motion' | 'Production' | 'Design';
  employmentType: 'Full-time' | 'Freelance' | 'Contract';
  stage: HiringStage;
  priority: Priority;
  ballInCourt: BallInCourt;
  ownerId: string;
  relatedProjectIds: string[];
  relatedClientIds: string[];
  targetStartDate: ISODateString;
  activeCandidatesCount: number;
  interviewsScheduled: number;
  summary: string;
}
