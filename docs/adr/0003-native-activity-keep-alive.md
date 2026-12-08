# Use React 19.2 Native `<Activity>` for Multi-Tab Keep-Alive

To reproduce `vue-vben-admin`'s multi-tab experience (switching tabs without losing unsaved form drafts or local UI state), we use React 19.2's native `<Activity mode="visible" | "hidden">` inside a lightweight `KeepAliveOutlet` instead of third-party keep-alive libraries or plain unmounting routes. `<Activity>` preserves component state and DOM while automatically cleaning up `useEffect` hooks when hidden, avoiding background leaks and fragile portal hacks.

## Considered Options

- **Plain `<Outlet />` without DOM caching**: Simpler, but unsaved form inputs and local component state are lost when switching tabs.
- **Third-party keep-alive libraries (e.g. `react-activation`)**: Rejected due to React 19 compatibility risks, portal hacks, and extra dependency weight.

## Consequences

- Requires React 19.2 or newer.
- The tab store must explicitly evict closed tabs from the cache pool (and support per-route `keepAlive` flags) so hidden views do not accumulate unbounded memory.
