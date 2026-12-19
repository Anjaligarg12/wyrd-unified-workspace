import { Clock, UserCheck, Users } from 'lucide-react';
import type { BallInCourt } from '@/types';
import { StatusTag } from './StatusTag';

interface BallInCourtBadgeProps {
  value: BallInCourt;
  className?: string;
  compact?: boolean;
}

export function BallInCourtBadge({
  value,
  className,
  compact = false,
}: BallInCourtBadgeProps) {
  if (value === 'client') {
    return (
      <StatusTag
        tone="client"
        icon={<UserCheck className="h-3 w-3" />}
        className={className}
      >
        {compact ? 'On client' : 'Waiting on client'}
      </StatusTag>
    );
  }

  if (value === 'team') {
    return (
      <StatusTag
        tone="team"
        icon={<Users className="h-3 w-3" />}
        className={className}
      >
        {compact ? 'On team' : 'Waiting on team'}
      </StatusTag>
    );
  }

  return (
    <StatusTag
      tone="done"
      icon={<Clock className="h-3 w-3" />}
      className={className}
    >
      {compact ? 'Clear' : 'No blocker'}
    </StatusTag>
  );
}
