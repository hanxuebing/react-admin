import { useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { buildMenuTree, findRouteByPath } from '@/router/menu';
import type { AppRouteConfig } from '@/router/types';
import { useAuthStore } from '@/stores/auth-store';
import { useTabsStore } from '@/stores/tabs-store';
import { Header } from './header';
import { KeepAliveOutlet } from './keep-alive-outlet';
import { Sidebar } from './sidebar';
import { TabBar } from './tab-bar';

interface AdminShellProps {
  routes: AppRouteConfig[];
}

export function AdminShell({ routes }: AdminShellProps) {
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const openTab = useTabsStore((s) => s.openTab);

  const menuItems = useMemo(() => buildMenuTree(routes, user), [routes, user]);

  useEffect(() => {
    const matched = findRouteByPath(routes, location.pathname);
    if (matched) {
      openTab({
        key: matched.path,
        path: matched.path,
        title: matched.meta.title,
        pinned: matched.meta.pinned,
        keepAlive: matched.meta.keepAlive,
      });
    }
  }, [location.pathname, openTab, routes]);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground">
      <Sidebar items={menuItems} />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header routes={routes} menuItems={menuItems} />
        <TabBar />
        <main className="flex-1 overflow-y-auto bg-background-deep p-4 md:p-5">
          <KeepAliveOutlet routes={routes} />
        </main>
      </div>
    </div>
  );
}
