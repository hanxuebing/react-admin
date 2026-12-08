# Admin Blueprint (`React 19.2 + shadcn/ui`)

A lean, single-repo React admin **Blueprint Template** inspired by `vue-vben-admin`'s visual polish and ergonomics, built from scratch for both human developers (clone & trim/extend) and AI coding agents (Codex, Claude Code, Antigravity).

## Highlights

- **Modern Lightweight Stack**: Vite + React 19.2+ + TypeScript (strict) + Tailwind CSS v4 + `shadcn/ui` + Zustand + TanStack Query + React Router v7 + Axios.
- **vben-Inspired Admin Shell**: Collapsible multi-level sidebar (popover submenus in collapsed mode), breadcrumbs, `Cmd+K` global menu search, fullscreen toggle, light/dark mode + 5 accent color themes.
- **Native React 19.2 `<Activity>` Keep-Alive**: Multi-tab navigation (`View Tab`) with pinned home tab, right-click context menu (refresh / close current / close others / close all), and zero third-party keep-alive hacks.
- **Static Routes + Permission Codes**: Typed route table with backend `roles` & `permissions` filtering for menus, route guards (403/404), and `<PermissionGuard>` action buttons.
- **Transparent CRUD Reference**: `src/features/users/` combines TanStack Table + React Hook Form + Zod + `shadcn/ui` Dialog/Table with zero JSON Schema black-box DSL.
- **AI-Agent Ready**: Flat `src/features/` architecture + root [`AGENTS.md`](./AGENTS.md) contract + [`GLOSSARY.md`](./GLOSSARY.md) + [`docs/adr/`](./docs/adr/).

## Quick Start

```bash
pnpm install
pnpm dev
```

Demo accounts (when `VITE_USE_MOCK=true`):
- **Admin**: `admin` / `123456` (full roles & permissions)
- **Viewer**: `viewer` / `123456` (read-only permissions; demonstrates 403 route guard & hidden CRUD buttons)

## Scripts

```bash
pnpm dev        # Start local dev server
pnpm typecheck  # TypeScript strict check
pnpm lint       # ESLint check
pnpm test       # Run Vitest + React Testing Library suite
pnpm build      # Typecheck + production Vite build
```

## Documentation

- [`docs/PROJECT_GUIDE.md`](./docs/PROJECT_GUIDE.md) — Comprehensive Chinese project guide (architecture, routing, RBAC, Keep-Alive, stores, API/Mock, and development SOPs)
- [`AGENTS.md`](./AGENTS.md) — Conventions, SOP to add a CRUD Feature Module, documentation sync rules, and checklists to strip optional capabilities
- [`GLOSSARY.md`](./GLOSSARY.md) — Canonical project terminology
- [`docs/adr/`](./docs/adr/) — Architecture Decision Records
- [`docs/specs/`](./docs/specs/) — Product & technical specifications
