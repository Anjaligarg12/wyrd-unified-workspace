import type { BallInCourt, ISODateString } from './common';

export type MessageChannel = 'email' | 'slack' | 'review_note' | 'call_note';

export type MessageDirection = 'inbound' | 'outbound';

export interface ClientMessage {
  id: string;
  clientId: string;
  projectId?: string;
  senderName: string;
  senderRole: string;
  direction: MessageDirection;
  channel: MessageChannel;
  subject: string;
  preview: string;
  body: string;
  sentAt: ISODateString;
  unread: boolean;
  requiresResponse: boolean;
  ballInCourt: BallInCourt;
}
