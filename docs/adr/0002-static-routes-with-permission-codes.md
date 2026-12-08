# Use Static Frontend Routes with Backend Permission Codes

We define the route tree and sidebar menu metadata statically in frontend TypeScript code, and filter visible menus, route access, and action buttons using `roles` and `permissions` returned by the backend after login. This keeps routing type-safe, eliminates tight coupling to a backend menu database schema, and makes it straightforward for both humans and AI coding agents to add or remove pages.

## Considered Options

- **Backend-driven dynamic menu tree**: Rejected as the default because mapping dynamic backend component paths breaks static analyzability, adds boilerplate, and complicates AI-assisted scaffolding.

## Consequences

- Adding a new page requires a frontend code change and deployment rather than a backend menu record update.
- Projects that later require fully dynamic backend menus will need to swap the route assembly layer while keeping the permission check helpers intact.
