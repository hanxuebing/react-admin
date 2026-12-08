# Admin Blueprint (`React 19.2 + shadcn/ui`)

[![CI](https://github.com/hanxuebing/react-admin/actions/workflows/ci.yml/badge.svg)](https://github.com/hanxuebing/react-admin/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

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

## Git Workflow & Contributing

- **Branching**: `main` is the default protected branch. Create short-lived branches for changes (`feat/<name>`, `fix/<name>`, `refactor/<name>`, `docs/<name>`, `chore/<name>`) and merge back via Pull Request using [`.github/pull_request_template.md`](./.github/pull_request_template.md).
- **Atomic Commits**: Keep each commit focused on a single logical change following [Conventional Commits](https://www.conventionalcommits.org/) (`feat`, `fix`, `refactor`, `style`, `docs`, `test`, `build`, `ci`, `chore`, `perf`).
- **CI Verification**: Every push and PR to `main` runs [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) (`pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build`). Make sure all four checks pass locally before opening a PR.

## License

Released under the [MIT License](./LICENSE).
