import { Briefcase } from 'lucide-react';
import { workspaceDataset } from '@/data';
import {
  BallInCourtBadge,
  Card,
  CardHeader,
  EmptyState,
  PageHeader,
  StatusTag,
} from '@/components/ui';

export function HiringPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Modules' }, { label: 'Hiring' }]}
        eyebrow="Talent module · Studio Lead only"
        title="Hiring"
        subtitle="Foundation shell connecting open creative production roles directly to client demand and active projects."
        actions={
          <StatusTag tone="neutral">
            <span className="font-mono tabular-nums">
              {workspaceDataset.hiring.length}
            </span>{' '}
            roles
          </StatusTag>
        }
      />

      <Card>
        <CardHeader
          title="Open & filled studio roles"
          description="Every hiring requirement references relatedProjectIds and relatedClientIds."
        />
        <ul className="mt-3 divide-y divide-border text-[13px]">
          {workspaceDataset.hiring.map((role) => (
            <li
              key={role.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <div className="min-w-0">
                <p className="font-medium text-text-primary">{role.roleTitle}</p>
                <p className="text-xs text-text-muted">
                  <span className="font-mono">{role.code}</span> ·{' '}
                  {role.department} · {role.employmentType} ·{' '}
                  {role.activeCandidatesCount} candidates
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusTag tone={role.stage === 'filled' ? 'done' : 'progress'} dot>
                  {role.stage.replace('_', ' ')}
                </StatusTag>
                <BallInCourtBadge value={role.ballInCourt} compact />
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <EmptyState
        compact
        icon={Briefcase}
        title="Candidate pipeline views arrive in Milestone 3"
        description="Stage filters, interview schedules, and project-capacity links will layer cleanly onto this shell."
      />
    </div>
  );
}
