import type { ReactNode } from 'react';
import { StatusTag, type StatusTagTone } from './StatusTag';

export type BadgeTone =
  | 'neutral'
  | 'accent'
  | 'blocked'
  | 'review'
  | 'progress'
  | 'done'
  | 'overdue';

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export function Badge({ children, tone = 'neutral', className }: BadgeProps) {
  return (
    <StatusTag tone={tone as StatusTagTone} className={className}>
      {children}
    </StatusTag>
  );
}
