import { Activity, useEffect, useMemo, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { findRouteByPath } from '@/router/menu';
import type { AppRouteConfig } from '@/router/types';
import { useTabsStore } from '@/stores/tabs-store';

interface KeepAliveOutletProps {
  routes: AppRouteConfig[];
}

/**
 * Multi-tab Keep-Alive container powered by React 19.2's native <Activity>.
 * - Preserves component state and DOM when switching tabs (mode="hidden").
 * - Automatically cleans up effects while hidden and re-runs them on return.
 * - Evicts entries immediately when their View Tab is closed.
 */
export function KeepAliveOutlet({ routes }: KeepAliveOutletProps) {
  const location = useLocation();
  const tabs = useTabsStore((s) => s.tabs);

  // Map<tabKey, ReactElement> retained only for currently open keepAlive tabs
  const cacheRef = useRef<Map<string, React.ReactNode>>(new Map());

  const activeRoute = useMemo(
    () => findRouteByPath(routes, location.pathname),
    [routes, location.pathname],
  );

  const openKeys = useMemo(() => new Set(tabs.map((t) => t.key)), [tabs]);

  // Evict closed tabs from cache immediately
  useEffect(() => {
    for (const cachedKey of Array.from(cacheRef.current.keys())) {
      if (!openKeys.has(cachedKey)) {
        cacheRef.current.delete(cachedKey);
      }
    }
  }, [openKeys]);

  // Ensure active keepAlive route is stored in cache
  if (activeRoute && activeRoute.meta.keepAlive !== false && !cacheRef.current.has(activeRoute.path)) {
    cacheRef.current.set(activeRoute.path, activeRoute.element);
  }

  const keepAliveTabs = tabs.filter(
    (tab) => tab.keepAlive !== false && cacheRef.current.has(tab.key),
  );

  const isCurrentCached = Boolean(
    activeRoute && activeRoute.meta.keepAlive !== false && cacheRef.current.has(activeRoute.path),
  );

  return (
    <div className="relative h-full w-full">
      {keepAliveTabs.map((tab) => {
        const isActive = tab.key === location.pathname;
        return (
          <Activity key={`${tab.key}:${tab.revision}`} mode={isActive ? 'visible' : 'hidden'}>
            <div className={isActive ? 'animate-vben-fade-slide h-full w-full' : 'h-full w-full'}>
              {cacheRef.current.get(tab.key)}
            </div>
          </Activity>
        );
      })}
      {!isCurrentCached && activeRoute ? (
        <div className="animate-vben-fade-slide h-full w-full">{activeRoute.element}</div>
      ) : null}
    </div>
  );
}
