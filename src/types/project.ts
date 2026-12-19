import type { BallInCourt, ISODateString, Priority } from './common';

export type ProjectStatus =
  | 'backlog'
  | 'in_progress'
  | 'in_review'
  | 'blocked'
  | 'delivered';

export type ProjectType =
  | 'Brand Film'
  | 'Social Cutdowns'
  | 'Product Launch'
  | 'Motion System'
  | 'Editorial Campaign'
  | 'Documentary';

export interface Project {
  id: string;
  code: string;
  title: string;
  clientId: string;
  type: ProjectType;
  status: ProjectStatus;
  priority: Priority;
  ballInCourt: BallInCourt;
  waitingReason?: string;
  waitingSince?: ISODateString;
  ownerId: string;
  editorIds: string[];
  dueDate: ISODateString;
  progressPercent: number;
  deliverablesCount: number;
  completedDeliverablesCount: number;
  relatedInvoiceIds: string[];
  summary: string;
}
