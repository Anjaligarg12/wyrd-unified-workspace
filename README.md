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

## Role-Based Access (Frontend-Only Demo)

> **Important:** Role switching in this workspace is a **frontend-only permission demonstration**, not production authentication or server-side authorization.

Centralized permission rules live in [`src/config/roles.ts`](src/config/roles.ts) and [`src/utils/permissions.ts`](src/utils/permissions.ts):

| Role | Allowed Views | Restricted Views |
| --- | --- | --- |
| **Admin (`admin`)** | Home, Projects, Clients, Finance, Hiring, Sales, Design System | None |
| **Editor (`editor`)** | Home, Projects, Clients, Design System | Finance, Hiring, Sales (hidden from nav, excluded from Home metrics/feed/search and Meeting Prep, blocked on direct URL access with `AccessRestricted`) |

- Demo role persists in `localStorage` (`wyrd-role`) across reloads.
- Switching roles from a restricted page safely navigates to an allowed route (`/`).

## Milestone Status

- **Milestone 1–5 (Complete):** Architecture, design tokens, 8 reusable component families, unified Home dashboard, 5 functional modules, and cross-module Client Meeting Preparation screen.
- **Milestone 6 (Complete):** Centralized Admin vs. Editor role-based access demonstration with cross-module data isolation and invoice-reference sanitization.
- **Milestone 7 (Upcoming):** Final QA, performance, polish, and submission readiness.
