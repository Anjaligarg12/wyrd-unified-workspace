import { useState } from 'react';
import {
  ArrowRight,
  FolderOpen,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  Alert,
  BallInCourtBadge,
  Button,
  Card,
  CardFooter,
  CardHeader,
  EmptyState,
  Input,
  StatusTag,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeaderCell,
  TableRow,
  Tabs,
} from '@/components/ui';

const SAMPLE_ROWS = [
  {
    id: 'row-1',
    code: 'WRD-201',
    title: 'Winter Reserve Hero Film',
    client: 'Kaveri Roasters',
    ballInCourt: 'client' as const,
    tone: 'client' as const,
    due: 'Today',
  },
  {
    id: 'row-2',
    code: 'INV-2026-138',
    title: 'Milestone 2 — Assembly & Lookdev',
    client: 'Solstice Audio',
    ballInCourt: 'client' as const,
    tone: 'overdue' as const,
    due: '9d overdue',
  },
  {
    id: 'row-3',
    code: 'WRD-207',
    title: 'City Commute OOH Film Suite',
    client: 'Verve Mobility',
    ballInCourt: 'team' as const,
    tone: 'team' as const,
    due: 'Today',
  },
  {
    id: 'row-4',
    code: 'WRD-206',
    title: 'Monsoon Teak Lookbook (Archived)',
    client: 'Aranya Living',
    ballInCourt: 'none' as const,
    tone: 'default' as const,
    due: 'Delivered',
    disabled: true,
  },
];

export function ComponentShowcase() {
  const [saving, setSaving] = useState(false);
  const [searchValue, setSearchValue] = useState('Kaveri');
  const [selectedRowId, setSelectedRowId] = useState<string>('row-1');
  const [dismissedAlert, setDismissedAlert] = useState(false);
  const [activePreviewTab, setActivePreviewTab] = useState('overview');

  const triggerLoading = () => {
    setSaving(true);
    window.setTimeout(() => setSaving(false), 1100);
  };

  return (
    <div className="space-y-6">
      {/* 1. Button */}
      <Card>
        <CardHeader
          title="1. Button"
          description="Variants (primary, secondary, ghost, danger), sizes, icon slots, loading, and disabled states."
        />
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" leftIcon={<Plus className="h-3.5 w-3.5" />}>
              New project
            </Button>
            <Button variant="secondary" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
              Meeting prep
            </Button>
            <Button variant="ghost">Cancel</Button>
            <Button variant="danger">Flag overdue</Button>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
            <Button variant="secondary" size="sm">
              Small (32px)
            </Button>
            <Button variant="secondary" size="md">
              Medium (36px)
            </Button>
            <Button variant="secondary" size="lg">
              Large (40px)
            </Button>
            <Button
              variant="primary"
              loading={saving}
              onClick={triggerLoading}
            >
              {saving ? 'Saving…' : 'Test loading state'}
            </Button>
            <Button variant="secondary" disabled>
              Disabled
            </Button>
          </div>
        </div>
      </Card>

      {/* 2. Input */}
      <Card>
        <CardHeader
          title="2. Input"
          description="Accessible labels, helper text, error validation, search icon with clear button, and disabled state."
        />
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            label="Search workspace"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onClear={() => setSearchValue('')}
            leftIcon={<Search className="h-3.5 w-3.5" />}
            placeholder="Search client, project, or invoice…"
            hint="Supports live clearing when non-empty."
          />
          <Input
            label="Project code"
            defaultValue="WRD-214"
            placeholder="WRD-000"
            hint="Stable identifier used across modules."
          />
          <Input
            label="Invoice reference (error state)"
            defaultValue="INV-INVALID"
            error="Invoice number must follow INV-YYYY-NNN format."
          />
          <Input
            label="Studio workspace ID (disabled)"
            defaultValue="wyrd-media-labs-prod"
            disabled
            hint="Managed centrally by Studio Lead."
          />
        </div>
      </Card>

      {/* 3. Table Row */}
      <Card>
        <CardHeader
          title="3. Table Row"
          description="Click or press Enter/Space on active rows to test selection, left semantic rails, hover, and disabled row states."
          action={
            <span className="font-mono text-xs text-text-muted">
              Selected: {selectedRowId}
            </span>
          }
        />
        <div className="mt-4">
          <TableContainer>
            <TableHead>
              <TableHeaderCell>ID</TableHeaderCell>
              <TableHeaderCell>Item</TableHeaderCell>
              <TableHeaderCell>Client</TableHeaderCell>
              <TableHeaderCell>Ownership</TableHeaderCell>
              <TableHeaderCell className="text-right">Due</TableHeaderCell>
            </TableHead>
            <TableBody>
              {SAMPLE_ROWS.map((row) => (
                <TableRow
                  key={row.id}
                  tone={row.tone}
                  interactive={!row.disabled}
                  disabled={row.disabled}
                  selected={selectedRowId === row.id}
                  onActivate={() => setSelectedRowId(row.id)}
                >
                  <TableCell className="font-mono text-xs text-text-muted">
                    {row.code}
                  </TableCell>
                  <TableCell className="font-medium text-text-primary">
                    {row.title}
                  </TableCell>
                  <TableCell className="text-text-secondary">
                    {row.client}
                  </TableCell>
                  <TableCell>
                    <BallInCourtBadge value={row.ballInCourt} compact />
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs text-text-secondary tabular-nums">
                    {row.due}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </TableContainer>
        </div>
      </Card>

      {/* 4. Status Tag */}
      <Card>
        <CardHeader
          title="4. Status Tag"
          description="Unified pill family backing status badges, priorities, and Waiting on client / Waiting on team indicators."
        />
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <StatusTag tone="neutral" dot>Backlog</StatusTag>
            <StatusTag tone="accent" dot>Active</StatusTag>
            <StatusTag tone="progress" dot>In progress</StatusTag>
            <StatusTag tone="review" dot>In review</StatusTag>
            <StatusTag tone="blocked" dot>Blocked</StatusTag>
            <StatusTag tone="overdue" dot>Overdue</StatusTag>
            <StatusTag tone="done" dot>Paid / Delivered</StatusTag>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
            <BallInCourtBadge value="client" />
            <BallInCourtBadge value="team" />
            <BallInCourtBadge value="none" />
            <StatusTag tone="client" size="md">Medium tag size</StatusTag>
          </div>
        </div>
      </Card>

      {/* 5. Card */}
      <Card>
        <CardHeader
          title="5. Card"
          description="Four restrained editorial surface variants with optional CardHeader and CardFooter."
        />
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          <Card variant="default">
            <h3 className="font-serif text-base text-text-primary">Default card</h3>
            <p className="mt-1 text-xs text-text-secondary">
              Primary paper surface (<code>--surface</code>) with hairline border.
            </p>
            <CardFooter>
              <span>Variant: default</span>
              <StatusTag tone="neutral">Static</StatusTag>
            </CardFooter>
          </Card>

          <Card variant="subtle">
            <h3 className="font-serif text-base text-text-primary">Subtle card</h3>
            <p className="mt-1 text-xs text-text-secondary">
              Secondary recessed container for nested groups and quiet metadata.
            </p>
            <CardFooter>
              <span>Variant: subtle</span>
              <StatusTag tone="neutral">Nested</StatusTag>
            </CardFooter>
          </Card>

          <Card variant="interactive">
            <h3 className="font-serif text-base text-text-primary">Interactive card</h3>
            <p className="mt-1 text-xs text-text-secondary">
              Hover or focus within to reveal stronger border and warm hover fill.
            </p>
            <CardFooter>
              <span>Variant: interactive</span>
              <span className="text-accent">Clickable →</span>
            </CardFooter>
          </Card>

          <Card variant="accent">
            <h3 className="font-serif text-base text-text-primary">Accent-rail card</h3>
            <p className="mt-1 text-xs text-text-secondary">
              Reserved for pinned high-signal surfaces like the latest client message.
            </p>
            <CardFooter>
              <span>Variant: accent</span>
              <StatusTag tone="accent">Featured</StatusTag>
            </CardFooter>
          </Card>
        </div>
      </Card>

      {/* 6. Tabs */}
      <Card>
        <CardHeader
          title="6. Tabs"
          description="ARIA tablist with Left/Right/Home/End keyboard navigation, counts, disabled tabs, underline & segmented variants."
        />
        <div className="mt-4 space-y-6">
          <Tabs
            ariaLabel="Underline tabs example"
            variant="underline"
            value={activePreviewTab}
            onChange={setActivePreviewTab}
            items={[
              {
                id: 'overview',
                label: 'Overview',
                count: 12,
                content: (
                  <p className="text-xs text-text-secondary">
                    Underline editorial tabs anchor page sections without adding heavy box borders.
                  </p>
                ),
              },
              {
                id: 'client',
                label: 'Waiting on client',
                count: 5,
                content: (
                  <p className="text-xs text-text-secondary">
                    Showing external feedback, CAD exports, and overdue receivable clearances.
                  </p>
                ),
              },
              {
                id: 'team',
                label: 'Waiting on team',
                count: 7,
                content: (
                  <p className="text-xs text-text-secondary">
                    Showing edits, HDR color passes, and proposal updates owed by Wyrd.
                  </p>
                ),
              },
              {
                id: 'archive',
                label: 'Archived (disabled)',
                disabled: true,
              },
            ]}
          />

          <div className="border-t border-border pt-4">
            <Tabs
              ariaLabel="Segmented tabs example"
              variant="segmented"
              defaultValue="week"
              items={[
                { id: 'today', label: 'Today' },
                { id: 'week', label: 'This week' },
                { id: 'month', label: 'This month' },
                { id: 'locked', label: 'Q4', disabled: true },
              ]}
            />
          </div>
        </div>
      </Card>

      {/* 7. Empty State */}
      <Card>
        <CardHeader
          title="7. Empty State"
          description="Calm, helpful guidance when filters return zero items or a queue is cleared."
        />
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <EmptyState
            icon={FolderOpen}
            title="No matching projects"
            description="No projects match the current filters. Adjust your query or clear filters to restore the full list."
            action={
              <>
                <Button variant="primary" size="sm">
                  Reset filters
                </Button>
                <Button variant="secondary" size="sm">
                  View all clients
                </Button>
              </>
            }
          />
          <EmptyState
            compact
            icon={FolderOpen}
            title="Compact empty state"
            description="Used inside tighter panels, drawers, or secondary module slices."
          />
        </div>
      </Card>

      {/* 8. Alert */}
      <Card>
        <CardHeader
          title="8. Alert"
          description="Accessible status and alert banners (info, accent, warning, danger, success) with optional actions and dismissal."
        />
        <div className="mt-4 space-y-3">
          <Alert tone="info" title="Reference date active">
            Relative timestamps and overdue flags are anchored to 19 Dec 2026 for consistent review across sessions.
          </Alert>
          <Alert tone="accent" title="Waiting on client approval">
            Kaveri Roasters has one pending cut review before social cutdowns can lock.
          </Alert>
          <Alert tone="warning" title="Team action due today">
            Verve Mobility requires an HDR color link before the 5:00 PM founder check-in.
          </Alert>
          {!dismissedAlert ? (
            <Alert
              tone="danger"
              title="Overdue receivable"
              onDismiss={() => setDismissedAlert(true)}
              action={
                <Button variant="danger" size="sm">
                  Review invoice
                </Button>
              }
            >
              Solstice Audio invoice INV-2026-138 ($14,500) is 9 days overdue.
            </Alert>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              onClick={() => setDismissedAlert(false)}
            >
              Restore dismissed danger alert
            </Button>
          )}
          <Alert tone="success" title="Retainer paid">
            Aranya Living settled INV-2026-143 one day ahead of due date.
          </Alert>
        </div>
      </Card>
    </div>
  );
}
