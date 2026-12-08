# 项目详细说明（Admin Blueprint Guide）

> 本文档是 `Admin Blueprint`（`react-shadcn-admin`）的完整中文技术与使用说明，覆盖设计理念、技术栈、目录结构、核心运行机制、内置功能模块、开发与裁剪 SOP 以及测试体系。
>
> **文档维护约定**：本文档与代码库保持强同步。根据 [`AGENTS.md`](../AGENTS.md) 的硬性规则，凡涉及项目结构、技术栈、路由、权限、状态管理、API/Mock、主题或业务模块的变更，都必须同步更新本文档。

---

## 1. 项目概述与设计理念

`Admin Blueprint` 是一个轻量、单仓库（Single-Repo）的现代化后台管理 **Blueprint Template**，基于 **Vite + React 19.2+ + TypeScript (strict) + Tailwind CSS v4 + shadcn/ui** 从零构建。

它在视觉层次、布局体验与交互细节上借鉴了 `vue-vben-admin`（可折叠多级侧边栏、多标签页保活、面包屑、`Cmd+K` 全局菜单搜索、暗黑模式与多套主题色），但刻意摒弃了重型 Monorepo、多 UI 适配层以及黑盒 JSON Schema DSL，做到：

- **对人类开发者透明可控**：组件源码直接位于 `src/components/ui/`，表格和表单直接使用主流社区原语（TanStack Table + React Hook Form + Zod），克隆后可自由扩展或按需裁剪。
- **对 AI Coding Agent 友好**：扁平化的 `src/features/` 业务模块隔离架构，配合根目录 [`AGENTS.md`](../AGENTS.md) 契约、[`GLOSSARY.md`](../GLOSSARY.md) 术语表与 [`docs/adr/`](./adr/) 架构决策记录，让 AI 助手能够准确理解并安全修改代码。

### 1.1 核心架构决策（ADR 摘要）

| 决策记录 | 核心结论 | 原因摘要 |
| --- | --- | --- |
| [ADR-0001](./adr/0001-react-and-shadcn-ui.md) | 采用 React + `shadcn/ui` 而非 Vue / 重型组件库 | 停留在 React 生态；组件源码拷入仓库，Tailwind 完全可控，避免黑盒封装。 |
| [ADR-0002](./adr/0002-static-routes-with-permission-codes.md) | 静态前端路由表 + 后端角色/权限码过滤 | 路由类型安全、可静态分析，不与后端菜单表结构强耦合，便于人工与 AI 增删页面。 |
| [ADR-0003](./adr/0003-native-activity-keep-alive.md) | 使用 React 19.2 原生 `<Activity>` 实现多标签保活 | 无需第三方 Portal Hack 库；隐藏时保留组件状态与 DOM，同时自动清理 `useEffect` 避免后台泄漏。 |

### 1.2 规范领域术语（Canonical Terminology）

项目代码与文档统一使用以下术语（详见 [`GLOSSARY.md`](../GLOSSARY.md)）：

- **Blueprint Template**：本模板仓库本身（避免称为 Framework、Monorepo 或 Scaffold CLI）。
- **Admin Shell**：持久化的外层管理框架，由侧边栏、顶栏、多标签栏和主内容区组成。
- **View Tab**：多标签栏中的一个已打开路由实例；`pinned` 标签不可关闭。
- **Keep-Alive Cache**：有界缓存池，用于保存隐藏状态下仍保活的路由视图，关闭对应 **View Tab** 时立即驱逐。
- **Feature Module**：`src/features/<name>/` 下的自包含业务垂直模块，包含页面、API、表单与类型，支持整体增删且禁止跨模块内部互引。
- **Role**：后端返回的粗粒度用户角色（如 `admin`、`viewer`）。
- **Permission Code**：后端返回的细粒度能力标识（如 `user:view`、`user:create`），用于控制路由、菜单与操作按钮。

---

## 2. 技术栈与核心依赖

| 类别 | 技术 / 库 | 版本（`package.json`） | 用途说明 |
| --- | --- | --- | --- |
| 构建与运行时 | Vite / React / React DOM | `^6.2.6` / `^19.2.0` | 构建工具与 UI 框架（依赖 React 19.2 原生 `<Activity>`） |
| 类型系统 | TypeScript | `^5.8.3` | 严格模式类型检查（`tsc --noEmit` / `tsc -b`） |
| 样式方案 | Tailwind CSS v4 + `@tailwindcss/vite` | `^4.1.3` | 原子化样式与 `@theme inline` 主题变量映射 |
| UI 原语 | `shadcn/ui` + Radix UI + `lucide-react` | Radix 各原语 / `^0.487.0` | 可拷贝源码的无障碍基础组件与线性图标库 |
| 路由管理 | React Router | `^7.5.0` | 静态路由匹配、登录态与权限守卫 |
| 客户端状态 | Zustand | `^5.0.3` | 轻量全局状态与 `persist` 本地持久化（认证、标签、主题、布局） |
| 服务端状态 | TanStack Query | `^5.72.0` | 接口数据缓存、加载状态与变更后自动失效刷新 |
| 数据表格 | TanStack Table | `^8.21.2` | 无头表格模型，结合 `shadcn/ui` Table 渲染 |
| 表单与校验 | React Hook Form + Zod + `@hookform/resolvers` | `^7.55.0` / `^3.24.2` / `^5.0.1` | 高性能受控/非受控表单与声明式 Schema 校验 |
| 网络请求 | Axios | `^1.8.4` | 统一请求实例、拦截器与可插拔单文件 Mock Adapter |
| 图表与通知 | Recharts / Sonner / `cmdk` | `^2.15.2` / `^2.0.3` / `^1.1.1` | 响应式图表、Toast 通知与 `Cmd+K` 命令面板 |
| 测试工具 | Vitest + React Testing Library + `jsdom` | `^3.1.1` / `^16.3.0` / `^26.0.0` | 单元测试与端到端交互集成测试 |
| 代码规范 | ESLint 9 + Prettier | `^9.24.0` / `^3.5.3` | 统一代码风格与 React Hooks 静态检查 |

---

## 3. 目录结构详解

```text
.
├── .env.example                 # 环境变量模板（VITE_API_BASE_URL / VITE_USE_MOCK）
├── .github/
│   ├── workflows/ci.yml         # GitHub Actions CI（typecheck / lint / test / build）
│   └── pull_request_template.md # 标准 PR 变更说明与验证清单模板
├── AGENTS.md                    # AI Agent 与团队协作开发契约（硬性规则、SOP、文档同步要求）
├── GLOSSARY.md                  # 规范领域术语表
├── LICENSE                      # MIT 开源协议
├── README.md                    # 项目英文简介、Git 工作流规范与快速入口
├── components.json              # shadcn/ui 配置
├── vite.config.ts               # Vite 与 Vitest 配置（含 @ -> ./src 路径别名，端口 5173）
├── docs/
│   ├── PROJECT_GUIDE.md         # 本文档：项目全景详细说明
│   ├── adr/                     # 架构决策记录（0001 ~ 0003）
│   └── specs/                   # 产品与技术规格说明书
└── src/
    ├── main.tsx                 # 应用挂载入口
    ├── App.tsx                  # AppProviders（QueryClient、主题同步、Toaster）与 BrowserRouter
    ├── index.css                # Tailwind v4 入口、亮/暗主题变量、5 套主色与滚动条样式
    ├── api/
    │   ├── http.ts              # Axios 实例、统一响应解包、Token 注入、401 登出、Mock 开关
    │   └── mock.ts              # 单文件内存 Mock Adapter（对接真实后端时可整体删除）
    ├── components/
    │   ├── permission-guard.tsx # usePermission Hook 与 <PermissionGuard> 权限包装组件
    │   └── ui/                  # 15 个 shadcn/ui 基础组件源码
    ├── features/                # 自包含业务 Feature Modules（禁止跨模块内部互引）
    │   ├── auth/                # 登录页、403 无权页、404 页面及认证 API
    │   ├── dashboard/           # 工作台（KPI 卡片、7 日趋势图、近期动态、保活便签）
    │   ├── users/               # 标准 CRUD 参考实现（列表、筛选、分页、表单弹窗、删除确认）
    │   └── system/              # 系统管理示例页（权限说明页，演示 Role 级路由守卫）
    ├── layouts/                 # Admin Shell 布局系统
    │   ├── admin-shell.tsx      # 壳层编排（侧边栏 + 顶栏 + Chrome 标签栏 + KeepAliveOutlet）
    │   ├── sidebar.tsx          # 可折叠侧边栏（底部迷你折叠按钮、半深色模式、Popover/Tooltip）+ 移动端抽屉
    │   ├── header.tsx           # 折叠按钮、快捷刷新、面包屑、胶囊 Cmd+K 搜索、全屏、主题色/半深色侧栏/明暗切换、在线状态头像
    │   ├── tab-bar.tsx          # vben Chrome 弧形多标签栏、中键关闭、右键菜单与右侧刷新/更多操作
    │   └── keep-alive-outlet.tsx# React 19.2 <Activity> 多标签保活容器 + fade-slide 切页过渡
    ├── lib/
    │   ├── permission.ts        # hasRole / hasPermission / canAccess 纯函数权限判定
    │   ├── permission.test.ts   # 权限判定单元测试
    │   └── utils.ts             # cn() 类名合并工具
    ├── router/
    │   ├── types.ts             # RouteMeta / AppRouteConfig 类型与 STATIC_ROUTES_META 静态元数据
    │   ├── index.tsx            # appRoutes 路由注册表、ProtectedShell 守卫与 AppRoutes
    │   └── menu.ts              # buildMenuTree / flattenMenuLeaves / findRouteByPath / deriveBreadcrumbs
    ├── stores/
    │   ├── auth-store.ts        # 登录态与用户信息（持久化至 localStorage: admin-auth-storage）
    │   ├── tabs-store.ts        # 多标签状态与纯函数操作（不持久化，随会话重置）
    │   ├── tabs-store.test.ts   # 标签页状态管理单元测试
    │   ├── theme-store.ts       # 明暗模式与 5 套主题色（持久化至 admin-theme-storage）
    │   └── layout-store.ts      # 侧边栏折叠与移动端抽屉状态（仅折叠态持久化至 admin-layout-storage）
    └── test/
        ├── setup.ts             # Vitest DOM 环境初始化（ResizeObserver / matchMedia 等）
        └── app-integration.test.tsx # 登录、RBAC 守卫、Keep-Alive 保活、用户 CRUD 集成测试
```

---

## 4. 核心架构与运行机制

### 4.1 应用启动与 Provider 树

在 [`src/App.tsx`](../src/App.tsx) 中，应用通过 `AppProviders` 统一包裹：

1. **TanStack Query (`QueryClientProvider`)**：默认配置 `retry: false`、`staleTime: 30_000`（30 秒内不重复触发相同查询）。`AppProviders` 支持传入自定义 `queryClient`，方便测试隔离。
2. **主题 DOM 同步**：监听 `useThemeStore` 的 `mode` 与 `accent`，调用 `applyThemeToDom(mode, accent)` 同步设置 `<html>` 的 `.dark` 类名和 `data-accent` 属性。
3. **全局 Toast (`<Toaster />`)**：基于 `sonner`，位于右上角（`top-right`），开启 `richColors` 与 `closeButton`。
4. **路由 (`BrowserRouter` + `AppRoutes`)**：在测试中可替换为 `MemoryRouter`。

### 4.2 静态路由、菜单树与面包屑派生

项目遵循单一数据源原则：只需在 [`src/router/types.ts`](../src/router/types.ts) 定义路由元数据（`STATIC_ROUTES_META`），并在 [`src/router/index.tsx`](../src/router/index.tsx) 绑定页面元素（`appRoutes`），其余导航体验均由 [`src/router/menu.ts`](../src/router/menu.ts) 自动派生：

```mermaid
flowchart LR
  Meta["STATIC_ROUTES_META<br/>(src/router/types.ts)"] --> Routes["appRoutes<br/>(src/router/index.tsx)"]
  Routes --> Guard["ProtectedShell 路由守卫<br/>(登录态 / 404 / 403)"]
  Routes --> Menu["buildMenuTree()<br/>侧边栏多级菜单"]
  Menu --> Search["flattenMenuLeaves()<br/>Cmd+K 全局菜单搜索"]
  Routes --> Crumb["deriveBreadcrumbs()<br/>顶栏面包屑"]
  Routes --> Tabs["AdminShell -> openTab()<br/>多标签栏 & Keep-Alive"]
```

当前内置静态路由一览：

| 路径 | 标题 | 图标 | 访问控制 | 保活 / 固定 | 对应页面 |
| --- | --- | --- | --- | --- | --- |
| `/login` | 登录页 | — | 公开 | — | `LoginPage` |
| `/403` | 无权访问 | — | 公开 | — | `ForbiddenPage` |
| `/` | 根路径 | — | 重定向至 `/dashboard` | — | `Navigate` |
| `/dashboard` | 工作台 | `LayoutDashboard` | 登录后可访问 | `pinned: true`, `keepAlive: true` | `DashboardPage` |
| `/system` | 系统管理（目录组） | `Settings` | 至少一个子菜单可见时显示 | — | — |
| `/system/users` | 用户管理 | `Users` | `permissions: ['user:view']` | `keepAlive: true` | `UsersPage` |
| `/system/access` | 权限说明 | `ShieldCheck` | `roles: ['admin']` | `keepAlive: true` | `AccessPage` |

### 4.3 RBAC 权限体系（Role + Permission Code）

权限判定核心位于 [`src/lib/permission.ts`](../src/lib/permission.ts)：

- `hasRole(userRoles, requiredRoles)`：未配置 `requiredRoles` 则放行；否则用户需命中其中**任意一个**角色。
- `hasPermission(userPermissions, requiredPermissions)`：未配置则放行；若用户拥有通配符 `'*'` 直接放行；否则命中其中**任意一个**权限码。
- `canAccess(subject, rule)`：同时满足 `hasRole` **且** `hasPermission` 才允许访问。

权限控制贯穿三个层次：

1. **菜单与搜索层**：`buildMenuTree()` 过滤掉 `hidden: true` 或 `canAccess` 为 `false` 的路由，若目录组下所有子菜单均不可见，则自动隐藏该目录组；`Cmd+K` 全局搜索直接基于过滤后的菜单树生成。
2. **路由守卫层**：`ProtectedShell` 按顺序检查：
   - 未登录（无 `token` 或 `user`）→ 重定向 `/login`，并通过 `location.state.from` 记录原目标路径以便登录后跳回。
   - 路由表无匹配 → 渲染 `NotFoundPage`（404）。
   - 无访问权限 → 渲染 `ForbiddenPage`（403）。
3. **按钮与区块层**：使用 [`src/components/permission-guard.tsx`](../src/components/permission-guard.tsx) 提供的 `<PermissionGuard roles={...} permissions={...} fallback={...}>` 或 `usePermission(rule)` 控制操作按钮显隐（例如用户管理页的 `user:create`、`user:edit`、`user:delete`）。

### 4.4 Admin Shell 布局与交互细节

[`src/layouts/admin-shell.tsx`](../src/layouts/admin-shell.tsx) 负责编排整个后台框架：

- **侧边栏（[`sidebar.tsx`](../src/layouts/sidebar.tsx)）**：
  - 桌面端（`md:` 及以上）：支持在 `w-56`（展开）与 `w-16`（折叠）间平滑切换，左下角提供 vben 风格迷你折叠按钮（`ChevronsLeft`/`ChevronsRight`）；折叠状态下，带子菜单的分组项通过 `Popover` 在右侧弹出子菜单，叶子菜单项通过 `Tooltip` 显示标题。
  - 支持**半深色侧边栏**（浅色模式下给 `<aside>` 附加 `.dark` 类，实现深色侧栏 + 浅色内容区经典搭配，状态持久化在 `theme-store`）。
  - 移动端（小于 `md`）：点击顶栏汉堡按钮以遮罩抽屉形式滑出，点击菜单项或遮罩自动关闭。
- **顶栏（[`header.tsx`](../src/layouts/header.tsx)）**：
  - 左侧：侧边栏折叠/展开按钮 + 快捷刷新当前页按钮（带旋转反馈）+ 动态面包屑。
  - 右侧：圆角胶囊 `Cmd+K` / `Ctrl+K` 菜单搜索弹窗（基于 `cmdk`）、浏览器全屏切换、5 套主题主色与半深色侧边栏开关面板、明暗模式切换按钮（统一带 `Tooltip`）、用户头像（含在线状态绿点）下拉菜单。
- **多标签栏（[`tab-bar.tsx`](../src/layouts/tab-bar.tsx)）**：
  - 还原 vben v5 Chrome 弧形标签风格（7×7 凹弧 SVG、非激活态竖线分割、鼠标中键关闭）；固定标签（如工作台）带图钉图标且不可关闭。
  - 支持右键上下文菜单及右侧工具栏（带刷新旋转反馈与更多下拉）：**刷新当前页**、**关闭当前**、**关闭其他**、**关闭全部**（保留固定标签）。

### 4.5 多标签与 React 19.2 原生 `<Activity>` Keep-Alive

[`src/layouts/keep-alive-outlet.tsx`](../src/layouts/keep-alive-outlet.tsx) 实现了无第三方依赖的状态保活：

1. **进入保活**：当访问 `meta.keepAlive !== false` 的路由时，将其 `element` 存入 `cacheRef`（`Map<path, ReactNode>`）。
2. **切换隐藏**：渲染所有已打开且在缓存池中的 `keepAliveTabs`，使用 React 19.2 原生 `<Activity key={`${tab.key}:${tab.revision}`} mode={isActive ? 'visible' : 'hidden'}>`。切走时处于 `hidden` 模式：组件内部 state 与 DOM 保持不变，同时 React 自动清理其 `useEffect`，切回时再恢复。
3. **手动刷新**：右键点击“刷新当前页”会调用 `refreshTab(key)` 递增该标签的 `revision`，导致 `<Activity>` 的 `key` 变化，从而强制卸载并重新挂载该页面实例。
4. **即时驱逐**：当 **View Tab** 关闭后，`useEffect` 对比 `openKeys` 立即从 `cacheRef` 删除已关闭条目，防止隐藏页面无限累积内存。
5. **非保活路由**：若路由显式配置 `keepAlive: false`，则不进入 `cacheRef`，直接渲染并在离开时卸载。

### 4.6 全局状态管理（Zustand Stores）

| Store 文件 | 管理状态 | 持久化 Key | 说明 |
| --- | --- | --- | --- |
| [`auth-store.ts`](../src/stores/auth-store.ts) | `token`、`user`（`id`, `username`, `displayName`, `email`, `avatar?`, `roles`, `permissions`） | `admin-auth-storage` | 提供 `setSession` / `clearSession` |
| [`tabs-store.ts`](../src/stores/tabs-store.ts) | `tabs`（默认含固定 `HOME_TAB` `/dashboard`）、`activeKey` | 无（内存态） | 导出纯函数 `addOrUpdateTab` / `removeTab` / `removeOtherTabs` / `removeAllClosableTabs`，便于单测 |
| [`theme-store.ts`](../src/stores/theme-store.ts) | `mode`（`'light' \| 'dark'`）、`accent`（5 种主色）、`semiDarkSidebar`（半深色侧边栏） | `admin-theme-storage` | rehydrate 时自动调用 `applyThemeToDom` |
| [`layout-store.ts`](../src/stores/layout-store.ts) | `sidebarCollapsed`、`mobileSidebarOpen` | `admin-layout-storage` | 通过 `partialize` 仅持久化 `sidebarCollapsed` |

### 4.7 网络层与单文件本地 Mock

#### HTTP 封装（[`src/api/http.ts`](../src/api/http.ts)）

- 统一响应信封协议：`interface ApiEnvelope<T> { code: number; data: T; message: string }`。
- **请求拦截器**：自动从 `useAuthStore` 读取 `token` 并注入 `Authorization: Bearer <token>`。
- **响应拦截器**：
  - 当响应体包含 `code` 字段时，`code === 0` 自动解包返回 `payload.data`；非 `0` 则弹出 `toast.error` 并 reject。
  - 当 HTTP 状态码为 `401` 时，自动调用 `clearSession()`、`resetTabs()`，提示登录失效并跳转 `/login`。
  - 其他网络/服务端错误统一通过 `toast.error` 提示。
- **Mock 切换**：当 `VITE_USE_MOCK === 'true'` 或 `MODE === 'test'` 时，将 `http.defaults.adapter` 替换为 `createMockAdapter()`。

#### 本地 Mock 接口清单（[`src/api/mock.ts`](../src/api/mock.ts)）

开发环境下模拟 `120ms` 延迟，测试环境（`MODE === 'test'`）零延迟；提供 `resetMockDb()` 供测试重置内存数据。

| 方法与路径 | 鉴权 | 说明 |
| --- | --- | --- |
| `POST /auth/login` | 否 | 校验演示账号密码，返回 `{ token, user }` |
| `GET /auth/me` | 是 | 返回当前登录用户的 `UserProfile` |
| `GET /dashboard/overview` | 是 | 返回 4 项 KPI 指标、7 日访问/订单趋势及近期动态 |
| `GET /users` | 是 | 支持 `keyword`、`status`、`page`、`pageSize` 查询，返回分页列表 |
| `POST /users` | 是 | 新增用户并插入内存列表头部 |
| `PUT /users/:id` | 是 | 更新指定用户记录 |
| `DELETE /users/:id` | 是 | 删除指定用户记录 |

### 4.8 主题与 UI 组件系统

- **主题与色彩（[`src/index.css`](../src/index.css)）**：
  - 对齐 `vue-vben-admin` v5 Design Tokens，使用 Tailwind CSS v4 `@import 'tailwindcss'` 与 `@custom-variant dark (&:is(.dark *))`。
  - 通过 `@theme inline` 将双层表面变量（`--background` / `--background-deep`、`--card`、`--popover`、`--primary`、`--sidebar` 等）映射为 Tailwind 工具类，并内置 `fade-slide` 切页过渡、登录页模糊光晕与 Chrome 标签栏过渡样式。
  - 内置 5 套预设主色（`data-accent`）：`blue`（Vben 蓝 `#006be6`）、`violet`（极光紫）、`emerald`（翡翠绿）、`rose`（玫瑰红）、`amber`（活力橙），分别适配亮/暗双模式及半深色侧边栏。
- **UI 原语（`src/components/ui/`）**：已内置 15 个基础组件：`avatar`、`badge`、`button`、`card`、`command`、`context-menu`、`dialog`、`dropdown-menu`、`input`、`label`、`popover`、`select`、`separator`、`table`、`tooltip`。

---

## 5. 内置 Feature Modules 详解

| 模块目录 | 包含文件 | 功能亮点 |
| --- | --- | --- |
| `src/features/auth/` | `api.ts`、`login-page.tsx`、`forbidden-page.tsx`、`not-found-page.tsx` | 左右分栏 vben 风格登录页；React Hook Form + Zod 校验；Mock 模式下显示演示账号一键填充区；403/404 引导页支持一键返回工作台。 |
| `src/features/dashboard/` | `api.ts`、`dashboard-page.tsx` | 欢迎横幅 + **工作台便签输入框**（专门用于直观体验切换标签后 React 19 `<Activity>` 状态保活）；4 张 KPI 趋势卡片；Recharts 响应式 7 日面积图（颜色自动跟随 `--primary` 与暗黑模式）；近期动态列表。 |
| `src/features/users/` | `api.ts`、`users-page.tsx`、`user-form-dialog.tsx` | **标准 CRUD 参考实现**：关键词/状态筛选与重置、TanStack Table 数据表格、分页器（默认每页 5 条）、新增/编辑复用同一 `UserFormDialog`（Zod 校验 + Radix Select `Controller`）、删除二次确认弹窗、`PermissionGuard` 精细控制增/改/删按钮、TanStack Query 变更后自动 `invalidateQueries`。 |
| `src/features/system/` | `access-page.tsx` | 管理员专属演示页（`roles: ['admin']`），展示当前用户的 `Roles` 与 `Permission Codes`，用于验证 `viewer` 账号菜单隐藏与直达 URL 触发 403。 |

---

## 6. 快速上手与常用命令

### 6.1 安装与运行

```bash
pnpm install
pnpm dev
```

默认开发地址为 `http://localhost:5173`。

### 6.2 环境变量

参考 [`.env.example`](../.env.example)：

| 变量名 | 默认值 | 说明 |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `/api` | Axios `baseURL`，对接真实后端时修改为实际接口前缀或域名 |
| `VITE_USE_MOCK` | `true` | 是否启用单文件本地 Mock Adapter（对接真实后端时设为 `false`） |

### 6.3 内置演示账号（`VITE_USE_MOCK=true`）

| 账号 | 密码 | 角色（`roles`） | 权限码（`permissions`） | 体验差异 |
| --- | --- | --- | --- | --- |
| `admin` | `123456` | `['admin']` | `user:view`, `user:create`, `user:edit`, `user:delete` | 可见全部菜单，拥有用户管理完整增删改查能力，可访问 `/system/access`。 |
| `viewer` | `123456` | `['viewer']` | `user:view` | 侧边栏隐藏“权限说明”，直接访问 `/system/access` 触发 403；用户管理页仅可查看，隐藏新增/编辑/删除按钮。 |

### 6.4 Package 脚本

| 命令 | 实际执行 | 说明 |
| --- | --- | --- |
| `pnpm dev` | `vite` | 启动本地开发服务器 |
| `pnpm typecheck` | `tsc --noEmit` | TypeScript 严格类型检查 |
| `pnpm lint` | `eslint .` | 运行 ESLint 静态检查 |
| `pnpm format` | `prettier --write "src/**/*.{ts,tsx,css}"` | 格式化源码 |
| `pnpm test` | `vitest run` | 运行全部单元与集成测试（单次） |
| `pnpm test:watch` | `vitest` | 监听模式运行测试 |
| `pnpm build` | `tsc -b && vite build` | 类型检查并构建生产包至 `dist/` |
| `pnpm preview` | `vite preview` | 本地预览生产构建产物 |

---

## 7. 日常开发与按需裁剪指南

### 7.1 新增一个 CRUD Feature Module

严格参考 `src/features/users/`，遵循 **Feature Module 隔离原则**（禁止跨模块导入内部文件）：

1. 创建 `src/features/<module>/`：
   - `api.ts`：定义请求/响应接口并基于 `@/api/http` 编写请求函数。
   - `<module>-form-dialog.tsx`：使用 React Hook Form + Zod + `shadcn/ui` Dialog 实现新增/编辑表单。
   - `<module>-page.tsx`：组合筛选栏 + TanStack Table + 分页 + `<PermissionGuard>`。
2. 在 [`src/router/types.ts`](../src/router/types.ts) 的 `STATIC_ROUTES_META` 中新增路由元数据（配置 `path`、`title`、`icon`、`keepAlive: true` 及可选的 `roles` / `permissions`）。
3. 在 [`src/router/index.tsx`](../src/router/index.tsx) 的 `appRoutes` 中挂载对应页面组件。侧边栏菜单、面包屑、`Cmd+K` 搜索与 **View Tab** 会自动生效。
4. （可选）若仍开启本地 Mock，在 [`src/api/mock.ts`](../src/api/mock.ts) 补充对应接口。
5. **同步更新文档**：若新增了核心模块、路由或约定，同步更新本文档（`docs/PROJECT_GUIDE.md`）及相关文档。

### 7.2 裁剪可选能力速查

完整步骤见 [`AGENTS.md`](../AGENTS.md) 中的 *SOP: Strip Optional Capabilities*，核心路径如下：

- **移除本地 Mock 对接真实后端**：设置 `VITE_USE_MOCK=false` 与 `VITE_API_BASE_URL` → 删除 `src/api/mock.ts` 并移除 `src/api/http.ts` 中的 `createMockAdapter` 引用 → 移除登录页的演示账号快捷填充区块。
- **移除示例用户模块**：删除 `src/features/users/` → 从 `src/router/types.ts` 和 `src/router/index.tsx` 移除 `users` 路由。
- **移除多标签栏与 Keep-Alive**：删除 `tab-bar.tsx`、`keep-alive-outlet.tsx`、`tabs-store.ts` → 在 `admin-shell.tsx` 直接渲染当前匹配路由 `element` → 移除 `header.tsx` 和 `http.ts` 中的 `resetTabs()` 调用。
- **移除 RBAC 权限控制**：移除 `STATIC_ROUTES_META` 中的 `roles` / `permissions` → 将 `src/lib/permission.ts` 的 `canAccess()` 简化为恒返回 `true`（或清理 `<PermissionGuard>`）。

---

## 8. 测试体系与质量门禁

项目使用 **Vitest + React Testing Library + jsdom**，当前包含 3 个测试套件：

- [`src/lib/permission.test.ts`](../src/lib/permission.test.ts)：验证 `hasRole`、`hasPermission`（含通配符 `*`）、`canAccess` 组合边界条件。
- [`src/stores/tabs-store.test.ts`](../src/stores/tabs-store.test.ts)：验证标签去重更新、固定标签防关闭、关闭当前标签的焦点回退、关闭其他/全部等逻辑。
- [`src/test/app-integration.test.tsx`](../src/test/app-integration.test.tsx)：端到端验证四大关键流程：
  1. 未登录自动重定向至登录页，以及 `admin` 账号完整登录流；
  2. `viewer` 账号触发 `/system/access` 403 守卫、隐藏管理员菜单及隐藏 CRUD 按钮；
  3. 工作台输入便签后切换至用户管理标签再切回，验证 React 19 `<Activity>` 状态保活；
  4. 用户管理模块的完整新增与删除闭环。

每次提交或完成改动前，必须依次通过以下 4 项验证命令：

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```
