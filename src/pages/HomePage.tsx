import { Link } from 'react-router-dom';
import { ArrowRight, CalendarClock, Layers } from 'lucide-react';
import { BUSINESS_MODULES } from '@/config/modules';
import { workspaceDataset } from '@/data';
import {
  Alert,
  BallInCourtBadge,
  Button,
  Card,
  CardFooter,
  CardHeader,
  PageHeader,
  StatCard,
  StatusTag,
} from '@/components/ui';
import {
  formatFullDate,
  getUnifiedAttentionItems,
  getWaitingCounts,
} from '@/utils';

export function HomePage() {
  const attentionItems = getUnifiedAttentionItems(workspaceDataset);
  const { waitingOnClient, waitingOnTeam } = getWaitingCounts(workspaceDataset);
  const overdueCount = attentionItems.filter((item) => item.isOverdue).length;

  const moduleCounts: Record<string, number> = {
    projects: workspaceDataset.projects.length,
    clients: workspaceDataset.clients.length,
    finance: workspaceDataset.invoices.length,
    hiring: workspaceDataset.hiring.length,
    sales: workspaceDataset.sales.length,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Workspace' }, { label: 'Home' }]}
        eyebrow="Milestone 2 · Shared Shell"
        title="Unified Workspace Home"
        subtitle="Shared shell, navigation, and reusable component system connecting Projects, Clients, Finance, Hiring, and Sales. Full daily triage arrives in Milestone 3."
        actions={
          <StatusTag
            tone="accent"
            icon={<CalendarClock className="h-3 w-3" />}
          >
            Ref. {formatFullDate(workspaceDataset.referenceDate)}
          </StatusTag>
        }
      />

      {overdueCount > 0 ? (
        <Alert
          tone="warning"
          title={`${overdueCount} overdue items detected across the seeded workspace`}
          action={
            <Link to="/finance">
              <Button variant="secondary" size="sm">
                Inspect Finance
              </Button>
            </Link>
          }
        >
          Full interactive triage grouping and priority queues layer onto this shell in Milestone 3.
        </Alert>
      ) : null}

      <section
        aria-label="Dataset summary"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Attention queue"
          value={attentionItems.length}
          hint="Linked items across all 5 modules"
        />
        <StatCard
          label="Waiting on client"
          value={waitingOnClient}
          hint="Feedback, assets, or invoice clearance"
          accent="client"
        />
        <StatCard
          label="Waiting on team"
          value={waitingOnTeam}
          hint="Internal actions owed by Wyrd"
          accent="team"
        />
        <StatCard
          label="Overdue"
          value={overdueCount}
          hint="Past reference date threshold"
          accent="overdue"
        />
      </section>

      <Card>
        <CardHeader
          title="Five modules, one relational graph"
          description="Stable identifiers link clients, projects, invoices, opportunities, hiring roles, and client messages."
          action={
            <Link to="/clients/cli_kaveri/prep">
              <Button
                variant="secondary"
                size="sm"
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              >
                Preview Meeting Prep
              </Button>
            </Link>
          }
        />
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {BUSINESS_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link key={mod.id} to={mod.route} className="group block">
                <Card variant="interactive" className="flex h-full flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border bg-surface-subtle text-accent">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-xs text-text-muted tabular-nums">
                        {moduleCounts[mod.id]} records
                      </span>
                    </div>
                    <h3 className="mt-3 font-serif text-lg text-text-primary">
                      {mod.label}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                      {mod.description}
                    </p>
                  </div>
                  <CardFooter className="mt-3 pt-2.5">
                    <span className="inline-flex items-center gap-1 font-medium text-accent">
                      Open module
                      <ArrowRight
                        className="h-3 w-3 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </CardFooter>
                </Card>
              </Link>
            );
          })}
          <Link to="/design-system" className="group block">
            <Card variant="accent" className="flex h-full flex-col justify-between p-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border bg-accent-soft text-accent">
                    <Layers className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <BallInCourtBadge value="team" compact />
                </div>
                <h3 className="mt-3 font-serif text-lg text-text-primary">
                  Design System
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                  Tokens, typography, spacing, and all 8 reusable component families.
                </p>
              </div>
              <CardFooter className="mt-3 pt-2.5">
                <span className="inline-flex items-center gap-1 font-medium text-accent">
                  Open reference
                  <ArrowRight
                    className="h-3 w-3 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </CardFooter>
            </Card>
          </Link>
        </div>
      </Card>
    </div>
  );
}
