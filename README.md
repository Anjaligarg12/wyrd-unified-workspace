# Wyrd Unified Workspace — Five apps, one home

Part 2 of the Wyrd Media Labs Frontend Developer Intern assignment. This repository unifies five studio business modules inside one calm, editorial workspace:

- **Projects** — deliverables, blockers, owners, and ball-in-court tracking
- **Clients** — directory, account health, messages, and cross-module meeting prep
- **Finance** — invoices, receivables, drafts, and retainer cadence
- **Hiring** — open creative roles tied to project demand
- **Sales** — renewals, expansions, and new client proposals

## Visual Direction

Harmonized with Part 1 ([All Work Dashboard](https://wyrd-all-work-dashboard.vercel.app/)):

- **Warm Editorial Studio** (light) and **Studio Obsidian** (dark) themes via CSS custom properties (`data-theme` + `localStorage` key `wyrd-theme`)
- **Typography:** `Newsreader` (editorial serif headings), `Inter` (clean UI body), `JetBrains Mono` (stable IDs, currency, and dates)
- **Ownership semantics:** Explicit visual distinction between **Waiting on client** and **Waiting on team** across modules

## Stack

- React 19 + TypeScript (strict)
- Vite 6
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Lucide React
- React Router v7

## Architecture

```
src/
├── components/
│   ├── feedback/      # AccessRestricted RBAC fallback
│   ├── navigation/    # Sidebar rail + RoleSwitcher
│   └── ui/            # Badge, BallInCourtBadge, Button, Card, EmptyState, PageHeader, StatCard, ThemeToggle
├── config/            # Module registry & role permission matrix
├── context/           # ThemeContext & RoleContext
├── data/              # Interconnected mock dataset with stable IDs (cli_*, prj_*, inv_*, sal_*, hir_*, msg_*)
├── layouts/           # AppShell (skip link, mobile bar, persistent sidebar, main outlet)
├── pages/             # Foundation shells for all routes + Meeting Prep + Design System
├── routes/            # React Router tree + ProtectedRoute guard
├── types/             # Strict TypeScript domain models
└── utils/             # Currency, deterministic dates, permissions, cross-module selectors
```

## Role-Based Access

- **Studio Lead (`studio_lead`)**: Full access across Home, Projects, Clients, Finance, Hiring, Sales, and Design System.
- **Editor (`editor`)**: Restricted access strictly to **Projects** and **Clients**. Direct visits to restricted routes display an `AccessRestricted` fallback (or redirect `/` to `/projects`), and cross-module Finance/Sales/Hiring slices inside Meeting Prep are hidden.

## Milestone Status

- **Milestone 1 (Complete):** Project foundation, design tokens, theme & role management, typed data models, relational mock dataset, routing, and reusable UI primitives.
- **Milestone 2+ (Upcoming):** Full interactive Home triage, Projects/Clients workflows, Meeting Prep workspace, Finance/Hiring/Sales views, and expanded Design System documentation.
