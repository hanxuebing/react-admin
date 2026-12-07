# Adopt React and shadcn/ui Instead of Vue

Although this template takes layout and UX inspiration from `vue-vben-admin`, we decided to build from scratch with React, TypeScript, and `shadcn/ui` rather than Vue and a monolithic UI component library (such as Element Plus or Ant Design Vue). We want to stay within the React ecosystem, own the UI source code directly via Tailwind-based primitives, and keep the codebase transparent for both human developers and AI coding agents.

## Considered Options

- **Fork and strip `vue-vben-admin`**: Rejected because vben v5's pnpm monorepo and multi-UI adapter layers are tightly coupled, and we want React rather than Vue.
- **React + Ant Design / MUI**: Rejected in favor of `shadcn/ui`, whose copy-into-repo component model avoids heavy wrapper abstractions and is easier for AI agents to inspect and customize directly.

## Consequences

- We give up Vue-native features like `<KeepAlive>` and out-of-the-box enterprise widgets (complex tables/forms), so React-native alternatives must be chosen explicitly.
- Every UI component lives in our repository and relies on Tailwind CSS, increasing visual control and agent legibility at the cost of owning component updates.
