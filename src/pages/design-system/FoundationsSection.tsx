import {
  Card,
  CardHeader,
  StatusTag,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@/components/ui';
import {
  PRIMARY_SWATCHES,
  RADIUS_SCALE,
  SEMANTIC_SWATCHES,
  SPACING_SCALE,
  THEME_TOKENS,
  TYPE_SCALE,
} from './tokens';

export function FoundationsSection() {
  return (
    <div className="space-y-6">
      {/* Primary & secondary colors */}
      <Card>
        <CardHeader
          title="Primary & secondary colours"
          description="Restrained warm paper surfaces paired with a single burnished-amber studio accent. No gradients."
        />
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {PRIMARY_SWATCHES.map((item) => (
            <div
              key={item.token}
              className="rounded-sm border border-border bg-surface-subtle/40 p-2.5"
            >
              <div
                className={`h-12 w-full rounded-[4px] border border-border ${item.bg}`}
              />
              <p className="mt-2 text-xs font-medium text-text-primary">
                {item.name}
              </p>
              <p className="font-mono text-[10.5px] text-text-muted">
                {item.token}
              </p>
              <p className="mt-0.5 text-[11px] text-text-secondary">
                {item.role}
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* Semantic colors */}
      <Card>
        <CardHeader
          title="Semantic colours"
          description="Calibrated for AA/AAA contrast in both themes. Note the distinct plum vs. amber split for Waiting on client vs. Waiting on team."
        />
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SEMANTIC_SWATCHES.map((item) => (
            <div
              key={item.name}
              className={`rounded-sm border p-3.5 ${item.bg} ${item.border}`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className={`text-[13px] font-medium ${item.fg}`}>
                  {item.name}
                </p>
                <span className={`font-mono text-[10.5px] ${item.fg}`}>
                  AA/AAA
                </span>
              </div>
              <p className="mt-1 text-xs text-text-secondary">{item.note}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Light & dark theme token reference */}
      <Card>
        <CardHeader
          title="Light & dark theme tokens"
          description="Exact CSS custom properties driving Warm Editorial Studio (light) and Studio Obsidian (dark)."
        />
        <div className="mt-4">
          <TableContainer>
            <TableHead>
              <TableHeaderCell>Token</TableHeaderCell>
              <TableHeaderCell>Group</TableHeaderCell>
              <TableHeaderCell>Warm Editorial (light)</TableHeaderCell>
              <TableHeaderCell>Studio Obsidian (dark)</TableHeaderCell>
              <TableHeaderCell>Usage</TableHeaderCell>
            </TableHead>
            <TableBody>
              {THEME_TOKENS.map((item) => (
                <TableRow key={item.token}>
                  <TableCell className="font-mono text-xs text-text-primary">
                    {item.token}
                  </TableCell>
                  <TableCell>
                    <StatusTag tone="neutral">{item.group}</StatusTag>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-2 font-mono text-xs text-text-secondary">
                      <span
                        className="h-3.5 w-3.5 rounded-[3px] border border-border-strong"
                        style={{ backgroundColor: item.lightHex }}
                        aria-hidden="true"
                      />
                      {item.lightHex}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-2 font-mono text-xs text-text-secondary">
                      <span
                        className="h-3.5 w-3.5 rounded-[3px] border border-border-strong"
                        style={{ backgroundColor: item.darkHex }}
                        aria-hidden="true"
                      />
                      {item.darkHex}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs text-text-secondary">
                    {item.usage}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </TableContainer>
        </div>
      </Card>

      {/* Typography scale */}
      <Card>
        <CardHeader
          title="Typography scale"
          description="Newsreader brings editorial warmth to titles and figures; Inter handles dense UI scanning; JetBrains Mono keeps IDs and currency aligned."
        />
        <div className="mt-4 divide-y divide-border">
          {TYPE_SCALE.map((entry) => (
            <div
              key={entry.role}
              className="grid grid-cols-1 gap-2 py-3.5 md:grid-cols-12 md:items-baseline"
            >
              <div className="md:col-span-4">
                <p className="text-xs font-medium text-text-primary">
                  {entry.role}
                </p>
                <p className="font-mono text-[10.5px] text-text-muted">
                  {entry.family} · {entry.spec}
                </p>
              </div>
              <div className="md:col-span-8">
                <p className={entry.className}>{entry.sample}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Spacing, Radii, and Focus states */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Spacing scale"
            description="4px editorial rhythm shared across sidebars, cards, and tables."
          />
          <ul className="mt-4 space-y-2.5">
            {SPACING_SCALE.map((item) => (
              <li
                key={item.token}
                className="flex items-center gap-3 text-xs"
              >
                <span className="w-16 shrink-0 font-mono text-text-muted">
                  {item.token}
                </span>
                <span className="w-10 shrink-0 font-mono text-text-primary tabular-nums">
                  {item.px}px
                </span>
                <span
                  aria-hidden="true"
                  className="h-2.5 shrink-0 rounded-[2px] bg-accent/80"
                  style={{ width: `${item.px * 2.5}px` }}
                />
                <span className="truncate text-text-secondary">
                  {item.usage}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader
              title="Border radii"
              description="Crisp editorial corners avoid overly bubbly dashboard chrome."
            />
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {RADIUS_SCALE.map((item) => (
                <div
                  key={item.token}
                  className="rounded-sm border border-border bg-surface-subtle/50 p-3 text-center"
                >
                  <div
                    className={`mx-auto h-10 w-10 border border-border-strong bg-surface ${item.className}`}
                  />
                  <p className="mt-2 font-mono text-xs text-text-primary">
                    {item.value}
                  </p>
                  <p className="text-[10.5px] text-text-muted">{item.token}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Focus & interaction states"
              description="High-contrast focus rings, calm surface hover shifts, and 150ms transitions."
            />
            <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-sm border border-border bg-surface p-3">
                <p className="font-medium text-text-primary">Hover</p>
                <p className="mt-0.5 text-text-muted">
                  Shifts surface to <code>--surface-hover</code> and border to{' '}
                  <code>--border-strong</code>.
                </p>
              </div>
              <div className="rounded-sm border border-border bg-surface p-3 outline-2 outline-offset-2 outline-accent">
                <p className="font-medium text-text-primary">Focus-visible</p>
                <p className="mt-0.5 text-text-muted">
                  <code>2px solid --focus-ring</code> with <code>2px</code> offset.
                </p>
              </div>
              <div className="rounded-sm border border-border bg-accent-soft p-3">
                <p className="font-medium text-accent">Active / Selected</p>
                <p className="mt-0.5 text-text-secondary">
                  Uses <code>--accent-soft</code> fill with crisp accent rail.
                </p>
              </div>
              <div className="rounded-sm border border-border bg-surface-subtle p-3 opacity-55">
                <p className="font-medium text-text-primary">Disabled</p>
                <p className="mt-0.5 text-text-muted">
                  <code>opacity: 0.5</code> + <code>cursor-not-allowed</code>.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
