# Wyrd Unified Workspace — Five apps, one home

Part 2 of the **Wyrd Media Labs Frontend Developer Intern** assignment. This unified internal workspace brings five creative production studio modules under one calm, editorial home — harmonized with Part 1 ([All Work Dashboard](https://wyrd-all-work-dashboard.vercel.app/)).

**Live Demo:** https://wyrd-unified-workspace-nu.vercel.app/  
**GitHub Repository:** https://github.com/Anjaligarg12/wyrd-unified-workspace  
**Author:** Anjali Garg — Frontend Developer | UI/UX Designer

---

## Assignment Objective

Design and build a responsive, functional frontend workspace combining **Projects**, **Clients**, **Finance**, **Hiring**, and **Sales** with:

- Consistent navigation across all five modules.
- A unified Home dashboard answering *"What needs my attention today across the entire business?"*
- A cross-module Client Meeting Preparation briefing where the **latest client message is visible without scrolling on a standard laptop (`1440×900`)**.
- Clear distinction between **Waiting on client** and **Waiting on our team**.
- A role-based access demonstration restricting the **Editor** role from Finance, Hiring, and Sales.
- A dedicated **Design System** page documenting tokens and eight reusable component families.

---

## Screenshots

| Unified Home — Warm Editorial Studio (Light) | Unified Home — Studio Obsidian (Dark) |
| --- | --- |
| ![Home Light Theme](docs/screenshots/home-light.png) | ![Home Dark Theme](docs/screenshots/home-dark.png) |

| Client Meeting Preparation (`1440×900`) | Design System |
| --- | --- |
| ![Client Meeting Prep](docs/screenshots/meeting-prep-light.png) | ![Design System](docs/screenshots/design-system-light.png) |

| Restricted Editor View (`/finance`) | Mobile Home (`390×844`) |
| --- | --- |
| ![Editor Restricted](docs/screenshots/editor-restricted.png) | ![Mobile Home](docs/screenshots/home-mobile.png) |

---

## Five Business Modules

1. **Projects (`/projects`)** — Displays project codes, types, names, associated clients, owners, progress bars, deliverable completion (`completed/total`), status tags, priority, ownership (`On client` / `On team`), and relative deadlines. Supports clickable KPI cards, status/ownership tabs, search, `?focus=` deep-linking, and a slide-over `DetailDrawer` with linked clients, invoices, staffing needs, and simulated session actions.
2. **Clients (`/clients`)** — Displays client profiles, brands, account owners, active project counts, relationship health, pending approvals, and latest communications with unread badges. Every card includes a prominent **`Prepare for Client Call`** action alongside a profile drawer with contacts, linked projects, message history, and RBAC-gated billing snapshots.
3. **Finance (`/finance`)** — Displays invoices, linked clients, amounts, payment status, due/paid dates, outstanding balances, and overdue receivables. Multi-currency summaries (`INR` and `USD`) stay cleanly separated without invalid cross-currency addition. Includes search, status/currency filters, `?focus=` deep-linking, and simulated `Send invoice` / `Send reminder` / `Mark as Paid` actions that dynamically recalculate all KPI cards.
4. **Hiring (`/hiring`)** — Features three views via tabs: **Roles & Demand** (connected directly to linked project codes and client briefings), **Candidate Pipeline** (6 linked candidates, statuses, interviewers, ownership, decision drawer), and **Interview Schedule** (chronological upcoming sessions). Includes simulated `Approve & Advance` / `Put on hold` hiring decisions.
5. **Sales (`/sales`)** — Displays opportunities, linked clients/prospects, pipeline stages, estimated deal values, probability-weighted forecasts (currency-safe), next follow-up dates, and owners. Includes stage/ownership filters, search, `?focus=` deep-linking, and simulated `Mark as Won` / `Log follow-up sent` actions.

---

## Home Dashboard Design Rationale

The Home screen opens with a **morning briefing** anchored to a deterministic reference date (`Sat, 19 Dec 2026`), avoiding drift across demo sessions. Every metric is computed directly from live underlying records (never hardcoded):

- **Top-down urgency hierarchy:** Overdue danger alert → 4 clickable KPI tiles (`Overdue & due today`, `Overdue`, `Waiting on team`, `Waiting on client`) → Unified attention feed sorted by deterministic urgency score and due date → Compact single-card **Module Summaries** ledger (preventing card overload).
- **Direct actionability:** Each feed item shows module label, record code, clickable title, concise next action, responsible owner, **Waiting on client / team** ownership pill, deadline, status, and deep link to the corresponding record.
- **Responsive clarity:** Renders as a structured hairline table on desktop (`lg+`) and stacked cards with semantic left rails on tablet/mobile.

---

## Client Briefing Design Rationale (`/clients/:clientId/prep`)

A team member preparing for a client call shouldn't need five open tabs:

- **Latest client message above the fold:** Compact breadcrumbs, client switcher (`<select>`), and tight header place the full latest client message at `y: 192px → 380px` on a `1440×900` laptop viewport (**520px** to spare above the fold).
- **Action ownership split:** Side-by-side **`Waiting on client`** (plum rail) and **`Waiting on our team`** (warm amber rail) sections show owner, status, deadline, and source link for every open item across permitted modules.
- **Deterministic meeting agenda:** Generated strictly from live overdue items, active blockers, unanswered messages, and permitted pipeline/billing records — zero invented copy.
- **Live client switching:** Changing the selected client updates the URL and every linked section consistently.

---

## Role Permission Matrix (Frontend-Only Demo)

> **Important:** Role switching is a **frontend-only permission demonstration**, not production authentication or server-side authorization.

Centralized rules live in [`src/config/roles.ts`](src/config/roles.ts) and [`src/utils/permissions.ts`](src/utils/permissions.ts):

| Role | Allowed Views | Restricted Views |
| --- | --- | --- |
| **Admin (`admin`)** | Home, Projects, Clients, Finance, Hiring, Sales, Design System | None |
| **Editor (`editor`)** | Home, Projects, Clients, Design System | Finance, Hiring, Sales |

Under **Editor**:
- Finance, Hiring, and Sales links are hidden from the sidebar.
- Home KPIs, alerts, module tabs, summaries, and search exclude restricted module records.
- Client profiles and Meeting Prep exclude Finance/Sales/Hiring panels, agenda items, finance-only emails (`isFinanceOnlyMessage`), inline invoice codes (`INV-YYYY-NNN` via `sanitizeFinanceText`), and billing summary copy.
- Direct URL access to `/finance`, `/hiring`, or `/sales` displays the accessible `AccessRestricted` screen.
- Role selection persists in `localStorage` (`wyrd-role`) across reloads; switching from a restricted route safely redirects to `/`.

---

## Design System (`/design-system`)

Harmonized with Part 1 using CSS custom properties (`data-theme="light"` / `data-theme="dark"`, persisted via `localStorage` key `wyrd-theme`):

- **Light theme:** *Warm Editorial Studio* (`#f6f3ea` canvas, `#fffdf8` surface, `#ece7da` sidebar, `#82470d` accent)
- **Dark theme:** *Studio Obsidian* (`#141311` canvas, `#1d1b18` surface, `#181714` sidebar, `#edb46b` accent)
- **Typography:** `Newsreader` (serif display/figures), `Inter` (UI body/labels), `JetBrains Mono` (stable IDs, currency, tabular dates)
- **Ownership semantics:** Plum (`--wait-client-*`) for **Waiting on client** vs. warm amber (`--wait-team-*`) for **Waiting on team**
- **Eight reusable component families** (used throughout the live application):
  1. `Button` — primary, secondary, ghost, danger, sizes, icon slots, loading, disabled
  2. `Input` — label, hint, error (`aria-invalid` / `role="alert"`), icons, clear button, disabled
  3. `Table Row` — `TableContainer`/`TableRow` with semantic left rails, selection, keyboard activation, disabled
  4. `Status Tag` — unified status & ball-in-court pill family (`Badge` and `BallInCourtBadge` compose it)
  5. `Card` — default, subtle, interactive, accent-rail + `CardHeader`/`CardFooter`
  6. `Tabs` — ARIA `tablist`/`tab`/`tabpanel`, arrow-key navigation, underline & segmented variants
  7. `Empty State` — default & compact variants with actions
  8. `Alert` — info, accent, warning, danger, success, optional action & dismiss
- **Accessibility:** Skip link (`#main-content`), `:focus-visible` outlines, Escape-key close on drawers/mobile menu, ARIA roles & labels, and global `prefers-reduced-motion: reduce` support.

---

## Technology Stack

- **React 19** & **TypeScript 5.8** (`strict: true`)
- **Vite 6** (with manual vendor chunk splitting)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **React Router v7**
- **Lucide React**

---

## Local Setup

```bash
git clone https://github.com/Anjaligarg12/wyrd-unified-workspace.git
cd wyrd-unified-workspace
npm install
npm run dev
```

Additional commands:

```bash
npm run typecheck   # tsc --noEmit
npm run build       # tsc -b && vite build
npm run preview     # Preview production bundle locally
```

---

## Actual Verification & Testing Results

Tested locally against the production build (`vite preview`) using TypeScript strict checks and headless Chrome CDP automation:

- **`npm run typecheck`:** Passed (`0` errors).
- **`npm run build`:** Passed in **727ms** with zero warnings (`dist/index.html` 1.83 kB, `index-*.css` 38.29 kB, `icons-*.js` 13.33 kB, `react-*.js` 107.37 kB, `index-*.js` 392.44 kB).
- **Linting:** No ESLint script is configured in `package.json`.
- **Cross-module relational integrity:** Verified zero dangling ID references across `team` (6), `clients` (5), `projects` (10), `invoices` (9), `sales` (6), `hiring` (5), `candidates` (6), and `messages` (8).
- **Responsive overflow audit (`48` checks):** Verified `scrollWidth <= innerWidth` across **6 viewport widths** (`320px`, `375px`, `390px`, `768px`, `1024px`, `1440px`) × **8 routes** (`/`, `/projects`, `/clients`, `/clients/cli_kaveri/prep`, `/finance`, `/hiring`, `/sales`, `/design-system`) — **`0` overflow failures**.
- **Above-the-fold client message (`1440×900`):** `#latest-client-message` measured at `top: 192px`, `bottom: 380px` (`<= 900px`) across all 5 clients.
- **Dynamic Finance recalculation (`?focus=INV-2026-138` → `Mark as Paid`):** Overdue KPI updated live from `2 invoices past due` (`₹3,10,000 + $14,500`) to `1 invoice past due` (`₹3,10,000`).
- **Role isolation (Editor):** Confirmed Finance/Hiring/Sales hidden in nav, excluded from Home metrics/feed/search (`INV-2026-138` returns empty state), redacted in Clients & Meeting Prep (`0` live invoice/sales/hiring leaks), and blocked via `AccessRestricted` on direct URL entry. Confirmed switching Admin → Editor from `/finance` safely redirects to `/` and persists `wyrd-role` across reload.
- **Accessibility & keyboard checks:** Verified skip link presence, `prefers-reduced-motion` rule loaded in built CSS, `Escape` closing `DetailDrawer` and mobile drawer, and `ArrowRight` moving selection on `Tabs` (`All modules` → `Projects`).
- **Console / runtime errors:** `0` console errors and `0` page errors across tested flows.

---

## Known Limitations

- **Frontend-only mock data & simulated mutations:** All edits (`Mark as Delivered`, `Mark as Paid`, `Approve & Advance`, `Mark as Won`, etc.) live in local React component state and reset on reload. There is no backend database, API, or persistent mutation store.
- **Demo RBAC only:** Role switching is client-side via `localStorage` and React context; it demonstrates UX/access isolation patterns but is not production authentication or server-side authorization.
- **No ESLint or unit test runner configured:** Verification relied on strict `tsc`, `vite build`, relational ID checks, and headless Chrome end-to-end checks.
- **Static sample code inside Design System:** `/design-system` intentionally displays static typography/alert sample strings such as `INV-2026-138` for documentation; these are not live Finance records.
- **Manual visual contrast check:** Colour tokens were carried forward from Part 1's AA/AAA-calibrated palette; an automated axe/Lighthouse contrast score was not run in this environment.

---

## AI Usage Disclosure

To stay transparent about my workflow on this assignment:

- **Antigravity (AI coding assistant):** Assisted with repository scaffolding, TypeScript architecture, component implementation, Tailwind CSS token mapping, debugging, headless browser QA scripts, screenshot capture, and README drafting.
- **ChatGPT:** Assisted with milestone planning, structuring requirements/prompts, and reviewing design trade-offs.
- **Author's role (Anjali Garg):** Defined the assignment goals and visual continuity with Part 1 (*Warm Editorial Studio* / *Studio Obsidian*), approved milestone scope and architecture decisions (including role boundaries, above-the-fold client message requirement, and simulated-action labeling), reviewed milestone outputs, and holds responsibility for final manual verification and submission approval.

---

## Repository History

Milestone commits on `main`:
- `e4d08d6` — `feat: initialize unified workspace architecture and typed data models`
- `ec9450e` — `feat: implement shared navigation and reusable design system`
- `7c747ac` — `feat: build cross-module home dashboard and daily attention feed`
- `f3d84ea` — `feat: implement projects clients finance hiring and sales modules`
- `23bef17` — `feat: build cross-module client meeting preparation experience`
- `62f1609` — `feat: implement role-aware navigation and restricted workspace access`
- `3f020b4` — `fix: polish reduced motion date format vercel spa config and chunking`
- `14ffda0` — `docs: finalize unified workspace assignment and quality assurance`
