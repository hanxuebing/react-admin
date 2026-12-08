# Admin Blueprint

A lean, single-repo React + `shadcn/ui` admin template inspired by `vue-vben-admin`'s layout and UX, designed to be both cloned by developers and read/transformed by AI coding agents.

## Language

**Blueprint Template**:
This repository itself — a flat, convention-driven admin starter intended to be cloned directly or read by AI coding agents to generate tailored projects.
_Avoid_: Framework, monorepo, scaffold CLI

**Permission Code**:
A fine-grained capability identifier (such as `user:create` or `user:delete`) returned by the backend to gate routes, menu items, and action buttons.
_Avoid_: Authority, auth key, privilege

**Role**:
A coarse-grained user grouping (such as `admin` or `editor`) returned by the backend for high-level route or section access.
_Avoid_: User group, profile

**Admin Shell**:
The persistent outer layout frame composed of the collapsible sidebar, top header bar, multi-tab bar, and main content viewport.
_Avoid_: Frame, chrome, wrapper

**View Tab**:
An open route instance tracked in the multi-tab bar of the **Admin Shell**; pinned tabs cannot be closed, and cached tabs stay alive until closed.
_Avoid_: Page tab, route pill, window

**Keep-Alive Cache**:
The bounded pool of mounted route views whose component state is preserved while hidden and evicted as soon as their **View Tab** is closed.
_Avoid_: Route cache, DOM cache

**Feature Module**:
A self-contained business vertical under `src/features/<name>/` bundling its pages, API calls, and types so it can be added or removed as a single unit.
_Avoid_: View folder, page bundle, plugin
