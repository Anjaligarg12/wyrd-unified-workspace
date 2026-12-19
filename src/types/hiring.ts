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

export type CandidateStatus =
  | 'portfolio_review'
  | 'interview_scheduled'
  | 'pending_decision'
  | 'offer_extended'
  | 'on_hold'
  | 'approved';

export interface Candidate {
  id: string;
  code: string;
  name: string;
  roleId: string;
  status: CandidateStatus;
  location: string;
  experienceYears: number;
  interviewerId: string;
  interviewAt?: ISODateString;
  interviewFormat?: 'Portfolio Call' | 'Technical Review' | 'Founder Chat';
  ballInCourt: BallInCourt;
  decisionNeeded: boolean;
  summary: string;
  highlights: string[];
}
