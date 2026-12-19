import { Clock, UserCheck, Users } from 'lucide-react';
import type { BallInCourt } from '@/types';
import { cn } from '@/utils/cn';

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
      <span
        className={cn(
          'inline-flex items-center gap-1.5 rounded-sm border border-wait-client-border bg-wait-client-bg px-2 py-0.5 text-[11px] font-medium leading-4 text-wait-client-fg whitespace-nowrap',
          className,
        )}
      >
        <UserCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>{compact ? 'On client' : 'Waiting on client'}</span>
      </span>
    );
  }

  if (value === 'team') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 rounded-sm border border-wait-team-border bg-wait-team-bg px-2 py-0.5 text-[11px] font-medium leading-4 text-wait-team-fg whitespace-nowrap',
          className,
        )}
      >
        <Users className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>{compact ? 'On team' : 'Waiting on team'}</span>
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm border border-done-border bg-done-bg px-2 py-0.5 text-[11px] font-medium leading-4 text-done-fg whitespace-nowrap',
        className,
      )}
    >
      <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{compact ? 'Clear' : 'No blocker'}</span>
    </span>
  );
}
