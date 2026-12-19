export interface ThemeTokenSpec {
  group: 'Surface & Ink' | 'Brand & Focus' | 'Semantic & Ownership';
  name: string;
  token: string;
  lightHex: string;
  darkHex: string;
  usage: string;
}

export const THEME_TOKENS: ThemeTokenSpec[] = [
  { group: 'Surface & Ink', name: 'Canvas', token: '--canvas', lightHex: '#f6f3ea', darkHex: '#141311', usage: 'Global workspace backdrop' },
  { group: 'Surface & Ink', name: 'Surface', token: '--surface', lightHex: '#fffdf8', darkHex: '#1d1b18', usage: 'Cards, inputs, tables, drawers' },
  { group: 'Surface & Ink', name: 'Surface Subtle', token: '--surface-subtle', lightHex: '#f1ede2', darkHex: '#24221d', usage: 'Segmented tracks, nested wells' },
  { group: 'Surface & Ink', name: 'Sidebar', token: '--sidebar', lightHex: '#ece7da', darkHex: '#181714', usage: 'Navigation rail and mobile bar' },
  { group: 'Surface & Ink', name: 'Border', token: '--border', lightHex: '#dad3c1', darkHex: '#2e2b25', usage: 'Default hairlines and dividers' },
  { group: 'Surface & Ink', name: 'Border Strong', token: '--border-strong', lightHex: '#c7bea7', darkHex: '#413d35', usage: 'Hover outlines, dashed frames' },
  { group: 'Surface & Ink', name: 'Text Primary', token: '--text-primary', lightHex: '#1e1c18', darkHex: '#f1ede2', usage: 'Headings and primary labels' },
  { group: 'Surface & Ink', name: 'Text Secondary', token: '--text-secondary', lightHex: '#4e4a41', darkHex: '#c3bdb0', usage: 'Body copy and table data' },
  { group: 'Surface & Ink', name: 'Text Muted', token: '--text-muted', lightHex: '#635e52', darkHex: '#9b9587', usage: 'Eyebrows, captions, IDs' },
  { group: 'Brand & Focus', name: 'Studio Accent', token: '--accent', lightHex: '#82470d', darkHex: '#edb46b', usage: 'Primary buttons, active nav rail' },
  { group: 'Brand & Focus', name: 'Accent Soft', token: '--accent-soft', lightHex: '#f5ead8', darkHex: '#302619', usage: 'Active navigation & row tint' },
  { group: 'Brand & Focus', name: 'Focus Ring', token: '--focus-ring', lightHex: '#82470d', darkHex: '#edb46b', usage: 'Keyboard focus-visible outline' },
  { group: 'Semantic & Ownership', name: 'Overdue / Danger', token: '--overdue-fg', lightHex: '#9e2119', darkHex: '#f7a19a', usage: 'Past-due items and errors' },
  { group: 'Semantic & Ownership', name: 'Blocked', token: '--status-blocked-fg', lightHex: '#8f2614', darkHex: '#f8b29a', usage: 'Blocked deliverables' },
  { group: 'Semantic & Ownership', name: 'Review / Waiting on Client', token: '--wait-client-fg', lightHex: '#4e3f7a', darkHex: '#cfc2f4', usage: 'Client feedback, approval, payment' },
  { group: 'Semantic & Ownership', name: 'In Progress / Waiting on Team', token: '--wait-team-fg', lightHex: '#82470d', darkHex: '#f2c182', usage: 'Action owed by Wyrd team' },
  { group: 'Semantic & Ownership', name: 'Todo / Neutral', token: '--status-todo-fg', lightHex: '#444b58', darkHex: '#c2c9d4', usage: 'Backlog and informational states' },
  { group: 'Semantic & Ownership', name: 'Done / Clear', token: '--status-done-fg', lightHex: '#2f542a', darkHex: '#a6d49c', usage: 'Completed work and paid invoices' },
];

export const PRIMARY_SWATCHES = [
  { name: 'Canvas', token: '--canvas', bg: 'bg-canvas', role: 'Primary ground' },
  { name: 'Surface', token: '--surface', bg: 'bg-surface', role: 'Elevated editorial paper' },
  { name: 'Sidebar', token: '--sidebar', bg: 'bg-sidebar', role: 'Structural rail' },
  { name: 'Surface Subtle', token: '--surface-subtle', bg: 'bg-surface-subtle', role: 'Secondary fill' },
  { name: 'Studio Accent', token: '--accent', bg: 'bg-accent', role: 'Primary interactive' },
  { name: 'Accent Soft', token: '--accent-soft', bg: 'bg-accent-soft', role: 'Secondary highlight' },
];

export const SEMANTIC_SWATCHES = [
  { name: 'Waiting on client', fg: 'text-wait-client-fg', bg: 'bg-wait-client-bg', border: 'border-wait-client-border', note: 'External blocker / review' },
  { name: 'Waiting on team', fg: 'text-wait-team-fg', bg: 'bg-wait-team-bg', border: 'border-wait-team-border', note: 'Internal Wyrd action' },
  { name: 'Overdue / Danger', fg: 'text-overdue-fg', bg: 'bg-overdue-bg', border: 'border-blocked-border', note: 'Past deadline / error' },
  { name: 'Blocked', fg: 'text-blocked-fg', bg: 'bg-blocked-bg', border: 'border-blocked-border', note: 'Cannot advance yet' },
  { name: 'Done / Paid', fg: 'text-done-fg', bg: 'bg-done-bg', border: 'border-done-border', note: 'Resolved / clear' },
  { name: 'Neutral / Draft', fg: 'text-todo-fg', bg: 'bg-todo-bg', border: 'border-todo-border', note: 'Queued / informational' },
];

export const TYPE_SCALE = [
  { role: 'Page Title', family: 'Newsreader', spec: 'clamp(1.75rem, 2.4vw, 2.25rem) · 400 · -0.02em', sample: 'Five apps, one home', className: 'font-serif text-[clamp(1.75rem,2.4vw,2.25rem)] font-normal leading-[1.12] tracking-[-0.02em] text-text-primary' },
  { role: 'Section Heading', family: 'Newsreader', spec: '1.125rem (18px) · 400 · 1.25', sample: 'Active client retainers', className: 'font-serif text-lg font-normal leading-tight text-text-primary' },
  { role: 'Metric Figure', family: 'Newsreader', spec: '1.625rem (26px) · 400 · tabular-nums', sample: '₹14,20,000', className: 'font-serif text-[26px] font-normal leading-none tabular-nums text-text-primary' },
  { role: 'Body Copy', family: 'Inter', spec: '0.84375rem (13.5px) · 400 · 1.55', sample: 'Clear separation between work waiting on the client and work owed by the studio team.', className: 'text-[13.5px] leading-relaxed text-text-secondary' },
  { role: 'UI Control / Label', family: 'Inter', spec: '0.8125rem (13px) · 500 · 1.4', sample: 'Meeting preparation', className: 'text-[13px] font-medium text-text-primary' },
  { role: 'Eyebrow / Table Header', family: 'Inter', spec: '0.6875rem (11px) · 500 · 0.08em uppercase', sample: 'DAILY TRIAGE · REFERENCE DATE', className: 'text-[11px] font-medium tracking-[0.08em] uppercase text-text-muted' },
  { role: 'ID / Code / Date', family: 'JetBrains Mono', spec: '0.75rem (12px) · 400 · tabular-nums', sample: 'WRD-201 · INV-2026-138 · 2026-12-19', className: 'font-mono text-xs tabular-nums text-text-primary' },
];

export const SPACING_SCALE = [
  { token: 'space-1', px: 4, usage: 'Tight icon gaps, chip padding' },
  { token: 'space-2', px: 8, usage: 'Inline control spacing' },
  { token: 'space-3', px: 12, usage: 'Compact row & alert padding' },
  { token: 'space-4', px: 16, usage: 'Grid gutters, stat cards' },
  { token: 'space-5', px: 20, usage: 'Default card interior padding' },
  { token: 'space-6', px: 24, usage: 'Section rhythm inside pages' },
  { token: 'space-8', px: 32, usage: 'Desktop main horizontal padding' },
  { token: 'space-10', px: 40, usage: 'Generous vertical breaks' },
];

export const RADIUS_SCALE = [
  { token: 'radius-xs', value: '3px', className: 'rounded-[3px]', usage: 'Keyboard hints, micro swatches' },
  { token: 'radius-sm', value: '5px', className: 'rounded-sm', usage: 'Buttons, inputs, tags, nav links' },
  { token: 'radius-md', value: '8px', className: 'rounded-md', usage: 'Cards, tables, elevated panels' },
  { token: 'radius-pill', value: '999px', className: 'rounded-full', usage: 'Avatars, status dots, icon rings' },
];
