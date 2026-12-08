# AGENTS.md — Admin Blueprint Contract

This repository is a lean, single-repo **Blueprint Template** built with **Vite + React 19.2+ + TypeScript (strict) + Tailwind CSS v4 + shadcn/ui**, taking layout and UX inspiration from `vue-vben-admin` without its monorepo or black-box wrappers.

Read `GLOSSARY.md` for canonical domain terms, `docs/PROJECT_GUIDE.md` for the full project guide, and `docs/adr/` before altering core architectural patterns.

## Directory Map

```text
src/
├── api/          # Axios instance (http.ts) & deletable single-file mock (mock.ts)
├── components/   # ui/ (shadcn/ui primitives) + shared components (PermissionGuard)
├── features/     # Self-contained Feature Modules (auth/, dashboard/, users/, system/)
├── layouts/      # Admin Shell (admin-shell, sidebar, header, tab-bar, keep-alive-outlet)
├── router/       # Static typed route registry, menu tree builder, route guard
├── stores/       # Zustand stores (auth, tabs, theme, layout)
└── lib/          # Pure utilities (cn, permission helpers)
```

## Hard Rules

1. **Feature Module Isolation**: Every business vertical lives under `src/features/<name>/` (pages, API calls, Zod schemas, local dialogs). Never import internal files from one Feature Module into another; hoist shared components to `src/components/` or utilities to `src/lib/`.
2. **No Schema DSL Wrappers**: Build tables with **TanStack Table + `shadcn/ui` Table** and forms with **React Hook Form + Zod + `shadcn/ui` Dialog/Input/Select** directly. Follow `src/features/users/` as the reference implementation.
3. **Keep-Alive via React 19.2 `<Activity>`**: Do not install third-party keep-alive libraries. Route caching is controlled via `meta.keepAlive` on static routes and handled by `src/layouts/keep-alive-outlet.tsx`.
4. **Canonical Terminology**: Use `Blueprint Template`, `Admin Shell`, `View Tab`, `Keep-Alive Cache`, `Feature Module`, `Role`, and `Permission Code` consistently (see `GLOSSARY.md`).
5. **Keep Project Documentation in Sync**: Whenever the project changes — including directory layout, tech stack or key dependencies, routes/menus, RBAC roles/permission codes, Zustand stores, HTTP/Mock endpoints, theme/UI primitives, Feature Modules, environment variables, or npm/pnpm scripts — you MUST update `docs/PROJECT_GUIDE.md` (and any affected sections of `README.md`, `AGENTS.md`, `GLOSSARY.md`, or `docs/adr/`) in the same change so documentation always reflects the latest codebase.

## SOP: Add a New CRUD Feature Module

1. Copy the structure of `src/features/users/` into `src/features/<module>/`:
   - `api.ts`: typed request/response interfaces + Axios calls (`http.get/post/put/delete`).
   - `<module>-form-dialog.tsx`: React Hook Form + Zod schema + shadcn Dialog.
   - `<module>-page.tsx`: filter bar + TanStack Table + pagination + `PermissionGuard` on create/edit/delete buttons.
2. Add route metadata in `src/router/types.ts` (`STATIC_ROUTES_META`) with `title`, `icon`, `keepAlive: true`, and optional `roles` / `permissions`.
3. Register the route component in `src/router/index.tsx` (`appRoutes`). Sidebar menu, breadcrumbs, `Cmd+K` search, and **View Tabs** update automatically.
4. (Optional) Add mock endpoints in `src/api/mock.ts` if `VITE_USE_MOCK=true` is still active.
5. Update `docs/PROJECT_GUIDE.md` (and `README.md` if highlights/quickstart changed) to reflect the new Feature Module, routes, permissions, and mock endpoints.

## SOP: Strip Optional Capabilities

- **Remove Local Mock Layer (Connect Real Backend)**:
  1. Set `VITE_USE_MOCK=false` and `VITE_API_BASE_URL=<your-api>` in `.env`.
  2. Delete `src/api/mock.ts` and remove the `createMockAdapter` import/block in `src/api/http.ts`.
  3. Remove the demo account quick-fill box in `src/features/auth/login-page.tsx`.
- **Remove Example Users Module**:
  1. Delete `src/features/users/`.
  2. Remove `users` from `src/router/types.ts` and `src/router/index.tsx`.
- **Remove Multi-Tab Bar & Keep-Alive**:
  1. Delete `src/layouts/tab-bar.tsx`, `src/layouts/keep-alive-outlet.tsx`, and `src/stores/tabs-store.ts`.
  2. In `src/layouts/admin-shell.tsx`, remove `<TabBar />` and `openTab`, and render the matched route's `element` directly.
  3. Remove `resetTabs()` calls from `src/layouts/header.tsx` and `src/api/http.ts`.
- **Remove RBAC Permissions**:
  1. Remove `roles` / `permissions` from `src/router/types.ts`.
  2. Simplify `canAccess()` in `src/lib/permission.ts` to always return `true` (or delete `PermissionGuard` usages).

## Documentation Sync Checklist

Before finishing any change that alters project behavior or structure, verify and update:

- `docs/PROJECT_GUIDE.md`: Keep directory map, tech stack versions, route table, RBAC rules, store inventory, API/Mock endpoints, Feature Modules, env vars, scripts, and test coverage accurate.
- `README.md` / `AGENTS.md`: Update quick start, highlights, directory map, or SOPs if affected.
- `GLOSSARY.md` / `docs/adr/`: Update if canonical terminology or core architectural decisions change.

## Verification Commands

Always run these before finishing changes:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```
