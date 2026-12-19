import { useEffect, useMemo, useState } from 'react';
import { FolderKanban, Search } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { workspaceDataset } from '@/data';
import {
  BallInCourtBadge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Input,
  PageHeader,
  StatusTag,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeaderCell,
  TableRow,
  Tabs,
} from '@/components/ui';
import { getClientById, isOverdue } from '@/utils';

export function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const focusParam = searchParams.get('focus') ?? '';
  const [query, setQuery] = useState(focusParam);
  const [scopeTab, setScopeTab] = useState('all');

  useEffect(() => {
    if (focusParam) {
      setQuery(focusParam);
    }
  }, [focusParam]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return workspaceDataset.projects.filter((project) => {
      if (scopeTab === 'client' && project.ballInCourt !== 'client') return false;
      if (scopeTab === 'team' && project.ballInCourt !== 'team') return false;
      if (!q) return true;
      const client = getClientById(workspaceDataset, project.clientId);
      return (
        project.title.toLowerCase().includes(q) ||
        project.code.toLowerCase().includes(q) ||
        (client?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [query, scopeTab]);

  const clearFilters = () => {
    setQuery('');
    setScopeTab('all');
    if (focusParam) {
      searchParams.delete('focus');
      setSearchParams(searchParams, { replace: true });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Modules' }, { label: 'Projects' }]}
        eyebrow="Production module · Role: Lead & Editor"
        title="Projects"
        subtitle="Built with the shared Input, Tabs, TableRow, StatusTag, Card, and EmptyState component families."
        actions={
          <StatusTag tone="neutral">
            <span className="font-mono tabular-nums">
              {workspaceDataset.projects.length}
            </span>{' '}
            seeded projects
          </StatusTag>
        }
      />

      <Card>
        <CardHeader
          title="Linked project records"
          description="Each record links to clientId, ownerId, relatedInvoiceIds, and ballInCourt state."
          action={
            <Input
              aria-label="Filter projects"
              containerClassName="w-full sm:w-64"
              placeholder="Search code, title, client…"
              leftIcon={<Search className="h-3.5 w-3.5" />}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onClear={clearFilters}
            />
          }
        />

        <div className="mt-4 space-y-4">
          <Tabs
            ariaLabel="Filter projects by ownership"
            variant="segmented"
            value={scopeTab}
            onChange={setScopeTab}
            items={[
              { id: 'all', label: 'All', count: workspaceDataset.projects.length },
              {
                id: 'client',
                label: 'Waiting on client',
                count: workspaceDataset.projects.filter((p) => p.ballInCourt === 'client').length,
              },
              {
                id: 'team',
                label: 'Waiting on team',
                count: workspaceDataset.projects.filter((p) => p.ballInCourt === 'team').length,
              },
            ]}
          />

          {filtered.length > 0 ? (
            <TableContainer>
              <TableHead>
                <TableHeaderCell>Code</TableHeaderCell>
                <TableHeaderCell>Project</TableHeaderCell>
                <TableHeaderCell>Client</TableHeaderCell>
                <TableHeaderCell>Ownership</TableHeaderCell>
                <TableHeaderCell>Due</TableHeaderCell>
              </TableHead>
              <TableBody>
                {filtered.map((project) => {
                  const client = getClientById(workspaceDataset, project.clientId);
                  const overdue =
                    project.status !== 'delivered' &&
                    isOverdue(project.dueDate, workspaceDataset.referenceDate);
                  const isFocused =
                    Boolean(focusParam) &&
                    project.code.toLowerCase() === focusParam.toLowerCase();
                  return (
                    <TableRow
                      key={project.id}
                      selected={isFocused}
                      tone={
                        overdue
                          ? 'overdue'
                          : project.ballInCourt === 'client'
                            ? 'client'
                            : project.ballInCourt === 'team'
                              ? 'team'
                              : 'default'
                      }
                    >
                      <TableCell className="font-mono text-xs text-text-muted">
                        {project.code}
                      </TableCell>
                      <TableCell className="font-medium text-text-primary">
                        {project.title}
                      </TableCell>
                      <TableCell className="text-text-secondary">
                        {client?.name ?? project.clientId}
                      </TableCell>
                      <TableCell>
                        <BallInCourtBadge value={project.ballInCourt} compact />
                      </TableCell>
                      <TableCell className="font-mono text-xs text-text-secondary tabular-nums">
                        {project.dueDate}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </TableContainer>
          ) : (
            <EmptyState
              compact
              icon={FolderKanban}
              title="No matching projects"
              description="Try another search query or switch back to all projects."
              action={
                <Button variant="secondary" size="sm" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          )}
        </div>
      </Card>
    </div>
  );
}
