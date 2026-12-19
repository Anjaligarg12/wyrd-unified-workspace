import {
  Badge,
  BallInCourtBadge,
  Button,
  Card,
  CardHeader,
  PageHeader,
  ThemeToggle,
} from '@/components/ui';

const surfaceTokens = [
  { name: 'Canvas', token: '--canvas', swatch: 'bg-canvas' },
  { name: 'Surface', token: '--surface', swatch: 'bg-surface' },
  { name: 'Surface Subtle', token: '--surface-subtle', swatch: 'bg-surface-subtle' },
  { name: 'Sidebar', token: '--sidebar', swatch: 'bg-sidebar' },
  { name: 'Accent', token: '--accent', swatch: 'bg-accent' },
  { name: 'Border', token: '--border', swatch: 'bg-border' },
];

export function DesignSystemPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="System reference · Foundation"
        title="Design System"
        subtitle="Harmonized with Part 1 (All Work Dashboard): Warm Editorial Studio light theme and Studio Obsidian dark theme. Full interactive documentation expands in a later milestone."
        actions={<ThemeToggle compact />}
      />

      <Card>
        <CardHeader
          title="Surface & accent tokens"
          description="Live CSS custom properties responding immediately to the active theme."
        />
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {surfaceTokens.map((item) => (
            <div
              key={item.token}
              className="rounded-sm border border-border bg-surface-subtle/40 p-2.5"
            >
              <div
                className={`h-12 w-full rounded-[4px] border border-border ${item.swatch}`}
              />
              <p className="mt-2 text-xs font-medium text-text-primary">
                {item.name}
              </p>
              <p className="font-mono text-[10.5px] text-text-muted">
                {item.token}
              </p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Typography scale"
            description="Newsreader (editorial display), Inter (UI body), JetBrains Mono (IDs & tabular metrics)."
          />
          <div className="mt-4 space-y-3">
            <div>
              <span className="font-mono text-[10.5px] text-text-muted uppercase">
                Display · Newsreader
              </span>
              <p className="font-serif text-3xl font-normal tracking-[-0.02em] text-text-primary">
                Five apps, one home.
              </p>
            </div>
            <div>
              <span className="font-mono text-[10.5px] text-text-muted uppercase">
                Body · Inter
              </span>
              <p className="text-[13.5px] text-text-secondary">
                Restrained, legible operational copy designed for long studio days.
              </p>
            </div>
            <div>
              <span className="font-mono text-[10.5px] text-text-muted uppercase">
                Monospace · JetBrains Mono
              </span>
              <p className="font-mono text-xs text-text-primary tabular-nums">
                WRD-201 · INV-2026-138 · $14,500 · 2026-12-19
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Core primitives"
            description="Semantic badges, ball-in-court ownership pills, and button variants."
          />
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap gap-2">
              <BallInCourtBadge value="client" />
              <BallInCourtBadge value="team" />
              <BallInCourtBadge value="none" />
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge tone="neutral">Neutral</Badge>
              <Badge tone="accent">Accent</Badge>
              <Badge tone="progress">In progress</Badge>
              <Badge tone="review">In review</Badge>
              <Badge tone="done">Done</Badge>
              <Badge tone="overdue">Overdue</Badge>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary">Primary action</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
