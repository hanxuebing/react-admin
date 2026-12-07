# Spec: React + shadcn/ui Admin Blueprint Template

## Problem Statement

Developers building React back-office systems often admire the visual polish and out-of-the-box admin ergonomics of `vue-vben-admin` (collapsible multi-level sidebar, multi-tab navigation with state preservation, clean neutral surface styling, light/dark themes, and clear auth/permission boundaries), yet find `vue-vben-admin` itself too heavy and mismatched for their needs: it is Vue-based, organized as a tightly coupled pnpm monorepo with multi-UI-library adapter layers, and bundled with heavy abstractions (JSON Schema form/table engines, multi-layout switchers, lock screens, i18n, and built-in mock servers). Meanwhile, existing lightweight React admin starters either lack the refined layout and multi-tab UX of vben or are poorly structured for AI coding agents (Codex, Claude Code, Antigravity) to read, customize, and scaffold new business modules reliably.

## Solution

Build a lean, single-repo **Blueprint Template** from scratch using Vite, React 19.2+, TypeScript (strict), Tailwind CSS v4, and `shadcn/ui`. The template faithfully reproduces the visual quality and core admin interactions of `vue-vben-admin` inside a clean **Admin Shell**, while keeping every layer transparent, flat, and free of black-box DSLs. Business capabilities are isolated into self-contained **Feature Modules**, accompanied by a root agent contract document (`AGENTS.md`) so that both human developers (via direct clone) and AI coding agents can add new CRUD modules, strip optional capabilities (tabs, permissions, mock layer), or wire up a real backend in minutes.

## User Stories

### Authentication & Access Control

1. As an unauthenticated visitor, I want to be redirected to a vben-style login page when accessing any protected route, so that protected admin screens are never exposed without a session.
2. As an admin user, I want to sign in with credentials on a clean, polished login page and be redirected to my original target route (or the Dashboard by default), so that I can resume my workflow immediately.
3. As an authenticated user, I want my session token and user identity (profile, **Roles**, and **Permission Codes**) to be restored on page refresh, so that I do not get logged out unexpectedly.
4. As an authenticated user, I want to log out from the user dropdown menu in the top header and have my session state and **Keep-Alive Cache** cleared, so that the next user on the same browser starts with a clean state.
5. As an authenticated user whose token expires or is rejected with HTTP 401, I want the HTTP client to clear my session and redirect me back to the login page gracefully, so that I am never stuck on broken screens.
6. As a user with limited **Roles** or **Permission Codes**, I want unauthorized routes to be hidden from the sidebar navigation menu, so that I only see sections I can actually use.
7. As a user who manually enters the URL of a route I lack permission for, I want to be shown a clear 403 Forbidden page instead of the target screen, so that route-level security is enforced consistently.
8. As a user who visits a non-existent URL, I want to see a clear 404 Not Found page with a quick action to return to the Dashboard, so that I can recover smoothly.
9. As a user viewing a management page, I want action buttons (such as Create, Edit, Delete) to appear only when my **Permission Codes** include the required capability, so that I am not presented with actions I cannot perform.

### Admin Shell & Visual Fidelity

10. As an admin user, I want a collapsible multi-level left sidebar with clean active-item highlighting, so that I can navigate deep hierarchies while maximizing workspace width when needed.
11. As an admin user with the sidebar collapsed, I want hovering over a parent menu icon to reveal its child items in a floating popover menu, so that I can still jump to nested routes without expanding the sidebar.
12. As an admin user, I want a top header bar displaying the sidebar collapse toggle, dynamic route breadcrumbs, global menu search trigger, fullscreen toggle, theme controls, and user profile menu, so that core workspace actions are always one click away.
13. As an admin user, I want to press `Cmd+K` / `Ctrl+K` (or click the search button) to open a command palette that fuzzy-searches all permitted menu routes and navigates on selection, so that I can jump across pages without using the mouse.
14. As an admin user, I want to toggle fullscreen mode from the top header, so that I can focus on dense data tables on smaller screens.
15. As an admin user, I want to switch between light and dark modes (with persistence across reloads) and choose from a small curated set of primary accent colors, so that the interface matches my visual preference while retaining vben's crisp neutral surfaces and subtle borders.
16. As an admin user on a narrower viewport, I want the sidebar to adapt cleanly (e.g., collapsing into a drawer on mobile/tablet widths), so that the **Admin Shell** remains usable without horizontal overflow.

### Multi-Tab Navigation & Keep-Alive

17. As an admin user, I want every visited page to open as a **View Tab** in the multi-tab bar below the header, so that I can switch rapidly between active tasks.
18. As an admin user, I want the Dashboard **View Tab** to be pinned by default and non-closable, so that I always have a stable home tab.
19. As an admin user, I want switching between open **View Tabs** to preserve unsaved form inputs, local UI state, and filter interactions for cached routes via the **Keep-Alive Cache**, so that checking another page never wipes out my in-progress work.
20. As an admin user, I want to right-click any **View Tab** to refresh the current view (re-mounting its cached instance), close the current tab, close other tabs, or close all closable tabs, so that I can manage tab clutter effortlessly.
21. As an admin user, I want closing a **View Tab** to immediately evict its entry from the **Keep-Alive Cache** and navigate to an adjacent open tab if it was active, so that memory stays bounded and navigation feels predictable.

### Reference Pages & CRUD Ergonomics

22. As an admin user, I want a polished Dashboard landing page with summary KPI cards and lightweight chart visualization, so that the template demonstrates realistic visual hierarchy out of the box.
23. As an admin user on the reference Users management **Feature Module**, I want to filter records via a clean top search bar, browse paginated results in a `shadcn/ui` DataTable, and see loading/empty states clearly, so that I have a production-grade table workflow.
24. As an admin user on the Users management page, I want to create and edit records inside a `shadcn/ui` Dialog or Sheet powered by React Hook Form and Zod validation, with clear inline validation messages and toast feedback, so that form interactions feel responsive and reliable.
25. As an admin user on the Users management page, I want to delete a record with an explicit confirmation dialog and automatic table refresh via TanStack Query cache invalidation, so that destructive actions are safe and data stays fresh.

### Developer & AI Coding Agent Experience

26. As a developer cloning the **Blueprint Template**, I want `pnpm install && pnpm dev` to launch a fully interactive app with zero backend setup (via the single-file local mock layer enabled by `VITE_USE_MOCK=true`), so that I can evaluate and customize the UI immediately.
27. As a developer integrating a real backend, I want to disable `VITE_USE_MOCK`, delete the single local mock module, and configure the API base URL without untangling mock server dependencies, so that transitioning to production APIs is trivial.
28. As a developer removing example code, I want deleting an example **Feature Module** (such as Users) to require only deleting its single feature folder and removing its route entry, so that no orphaned files remain across the repository.
29. As an AI coding agent (Codex, Claude Code, Antigravity) reading the **Blueprint Template**, I want a clear root `AGENTS.md` contract explaining directory boundaries, naming conventions, the exact SOP for creating a new CRUD **Feature Module**, and exact instructions for stripping optional capabilities (multi-tabs, permissions, mock data), so that I can generate or tailor projects accurately without breaking the **Admin Shell**.
30. As a developer or AI coding agent extending the template, I want strict TypeScript checking, ESLint, Prettier, and a consistent `@/` path alias configured from day one, so that generated and hand-written code stay uniformly clean.

## Implementation Decisions

### Architecture & Module Boundaries

- **Single-Repo Flat Architecture**: Reject monorepo tooling and multi-UI adapter layers. Organize the entire application inside a single Vite + React 19.2+ + TypeScript (strict) package using `pnpm`, Tailwind CSS v4, and `@/` path alias resolution.
- **UI Layer (`shadcn/ui` + Tailwind CSS v4)**: Own all UI primitives directly in the repo via `shadcn/ui` (Radix primitives + Tailwind CSS). Express vben-inspired surface tones, subtle borders, light/dark palettes, and curated accent colors exclusively through CSS custom properties rather than a heavy runtime preferences engine (see ADR 0001).
- **Admin Shell Module**: Compose the persistent layout from four focused parts:
  - Collapsible multi-level Sidebar (with hover submenu popover in collapsed mode and drawer behavior on narrow screens)
  - Top Header Bar (collapse toggle, dynamic Breadcrumbs derived from matched static routes, `Cmd+K` Command Menu search, fullscreen toggle, light/dark + accent color switcher, user dropdown)
  - Multi-Tab Bar (pinned home tab, active indicator, close button, context menu for refresh / close current / close others / close all)
  - `KeepAliveOutlet` viewport container
- **Keep-Alive Cache via React 19.2 `<Activity>`**: Implement `KeepAliveOutlet` using React 19.2's native `<Activity mode="visible" | "hidden">` keyed by open **View Tab** route keys (see ADR 0003). Support a per-route `keepAlive` boolean in route metadata (defaulting to enabled for standard pages, disabled for error/login pages). When a **View Tab** is closed, remove its key from the cache pool immediately; when "Refresh" is triggered, bump an instance revision key to cleanly remount that tab's tree.
- **Static Routing & Permission System**: Define all routes and sidebar metadata statically in a typed route registry (see ADR 0002). Each route declares optional `meta` (`title`, `icon`, `hidden`, `pinned`, `keepAlive`, `roles`, `permissions`). Provide pure helper functions to:
  - Filter the route tree into visible sidebar menu items and `Cmd+K` searchable entries
  - Guard protected routes (unauthenticated -> Login; missing **Role**/**Permission Code** -> 403)
  - Gate action buttons via a lightweight permission component and hook
- **State Management & Data Layer**:
  - **Zustand** stores strictly for client state: `auth` (token, user profile, roles, permissions, login/logout actions), `tabs` (open **View Tabs**, active tab, refresh revisions, close/pin actions), `theme` (light/dark mode, accent color, persisted to `localStorage`), and `layout` (sidebar collapsed state).
  - **TanStack Query** for all server state (list queries, mutations, cache invalidation, loading/error states).
  - **Axios** HTTP client with request interceptor (attaching auth bearer token) and response interceptor (unwrapping standard response envelope, handling HTTP 401 session expiry, surfacing API errors via toast).
- **Single-File Local Mock Layer**: Implement a lightweight Axios adapter / mock interceptor gated by `VITE_USE_MOCK=true`. It simulates login (supporting at least an admin account and a restricted viewer account to demonstrate **Permission Code** gating), user profile fetch, dashboard KPI/chart metrics, and full CRUD operations on the Users **Feature Module** in memory. Turning off the env flag or deleting the single mock module cleanly removes all mock behavior.
- **Feature Module Pattern (Reference Verticals)**:
  - `auth` **Feature Module**: vben-style split/card Login page with quick-fill demo credentials when mock mode is active, plus 403 and 404 error views.
  - `dashboard` **Feature Module**: KPI stat cards + lightweight chart visualization (using `recharts` via `shadcn/ui` Chart) showcasing surface styling and dark mode support.
  - `users` **Feature Module**: Complete CRUD reference combining **TanStack Table + shadcn Table** (search filter bar, pagination, sortable columns, row actions gated by **Permission Codes**) with **React Hook Form + Zod + shadcn Dialog/Sheet** (create/edit form) and confirmation dialog for deletion. No JSON Schema wrapper DSL.
  - **Cross-Feature Isolation Rule**: **Feature Modules** must not import internal files from other **Feature Modules**; shared UI components and utilities live in shared components/lib layers.
- **AI Agent Contract (`AGENTS.md`)**: Ship a concise, authoritative `AGENTS.md` at the repo root documenting the architecture map, **Glossary** references, step-by-step recipe to add a new CRUD **Feature Module**, and explicit checklists for stripping optional modules (removing multi-tabs/Keep-Alive, removing RBAC permissions, removing the local mock layer).

## Testing Decisions

### Guiding Principle

Test external, user-observable behavior and domain invariants — never internal React state hooks, CSS class implementation details, or component internals. Keep test seams minimal and at the highest practical level.

### Primary Testing Seams

1. **Application / Feature Integration Seam (Highest Seam)**:
   - Use **Vitest + React Testing Library** rendering routed feature flows (or the full **Admin Shell** with `MemoryRouter`) against the **Axios mock adapter seam** (no hand-rolled component-level hook mocks).
   - Verify end-to-end user-visible behaviors:
     - Unauthenticated redirect to Login, successful sign-in, and 401 logout handling
     - Route guard returning 403 for unauthorized **Roles**/**Permission Codes**, and hiding unauthorized sidebar items and CRUD action buttons
     - Opening multiple **View Tabs**, preserving unsaved form input when switching tabs via `<Activity>`, refreshing a tab to reset state, and closing a tab to evict its **Keep-Alive Cache**
     - Users CRUD workflow: listing, filtering, creating with Zod validation feedback, editing, and deleting with confirmation
2. **Pure Domain Helper Seam**:
   - Unit-test pure functions with zero React rendering overhead: permission/role matching & menu tree filtering, breadcrumb derivation, and **View Tab** list transition logic (pin protection, close current/others/all, active fallback selection).

### Prior Art

Greenfield repository; no existing test suite yet. Establish Vitest + React Testing Library + `@testing-library/user-event` as the single test runner and testing convention for the template.

## Out of Scope

- Monorepo architecture (`pnpm-workspace`, Turborepo) or multi-UI-library adapters (Element Plus, Ant Design, Naive UI)
- JSON Schema-driven Form/Table engines or heavy secondary component wrappers
- Multi-layout mode switcher (7+ layout variants), lock screen, or complex runtime preferences drawer
- Internationalization (i18n) infrastructure and translation files
- Heavy built-in mock servers (e.g. Nitro / Express / MSW server setups)
- Backend-driven dynamic menu/route tree loading (deferred; static routes are the default per ADR 0002)
- Standalone CLI scaffolding generator (deferred until the **Blueprint Template** itself is validated and stable)

## Further Notes

- **Related Documents**:
  - Domain vocabulary: `GLOSSARY.md`
  - Architecture decisions: `docs/adr/0001-react-and-shadcn-ui.md`, `docs/adr/0002-static-routes-with-permission-codes.md`, `docs/adr/0003-native-activity-keep-alive.md`
- **Repository Naming Note**: The current workspace directory is named `vue-admin`, while the project targets React + `shadcn/ui`. Renaming the directory/repository (e.g., to `react-shadcn-admin` or `admin-blueprint`) is optional and can be done at any time without affecting the spec.
- **Verification Gate**: Before considering the initial template implementation complete, run type-checking (`tsc --noEmit`), linting, unit/integration tests, production build (`pnpm build`), and verify interactive flows in the browser (login, theme toggle, sidebar collapse, multi-tab keep-alive, and Users CRUD).
