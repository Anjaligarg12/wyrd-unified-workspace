import { FolderKanban } from 'lucide-react';
import { workspaceDataset } from '@/data';
import {
  Badge,
  BallInCourtBadge,
  Card,
  CardHeader,
  EmptyState,
  PageHeader,
} from '@/components/ui';
import { getClientById } from '@/utils';

export function ProjectsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Production module · Role: Lead & Editor"
        title="Projects"
        subtitle="Foundation shell wired to the typed Projects dataset. Interactive filtering, grouping, and detail drawers will be built in Milestone 2."
        actions={
          <Badge tone="neutral">
            <span className="font-mono tabular-nums">
              {workspaceDataset.projects.length}
            </span>{' '}
            seeded projects
          </Badge>
        }
      />

      <Card>
        <CardHeader
          title="Linked project records"
          description="Each record links to clientId, ownerId, relatedInvoiceIds, and ballInCourt state."
        />
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-border text-[11px] font-medium tracking-[0.04em] text-text-muted uppercase">
                <th className="py-2.5 pr-4">Code</th>
                <th className="py-2.5 pr-4">Project</th>
                <th className="py-2.5 pr-4">Client</th>
                <th className="py-2.5 pr-4">Ownership</th>
                <th className="py-2.5">Due</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {workspaceDataset.projects.map((project) => {
                const client = getClientById(workspaceDataset, project.clientId);
                return (
                  <tr key={project.id} className="hover:bg-surface-hover">
                    <td className="py-2.5 pr-4 font-mono text-xs text-text-muted">
                      {project.code}
                    </td>
                    <td className="py-2.5 pr-4 font-medium text-text-primary">
                      {project.title}
                    </td>
                    <td className="py-2.5 pr-4 text-text-secondary">
                      {client?.name ?? project.clientId}
                    </td>
                    <td className="py-2.5 pr-4">
                      <BallInCourtBadge value={project.ballInCourt} compact />
                    </td>
                    <td className="py-2.5 font-mono text-xs text-text-secondary tabular-nums">
                      {project.dueDate}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <EmptyState
        icon={FolderKanban}
        title="Full Projects workspace queued for Milestone 2"
        description="Board views, client/team ownership filters, status transitions, and deliverable drawers will layer onto this foundation."
      />
    </div>
  );
}
