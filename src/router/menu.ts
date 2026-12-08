import { type AccessSubject, canAccess } from '@/lib/permission';
import type { AppRouteConfig, BreadcrumbItem, MenuItem } from './types';

export function buildMenuTree(
  routes: AppRouteConfig[],
  subject: AccessSubject | null,
): MenuItem[] {
  const result: MenuItem[] = [];

  for (const route of routes) {
    if (route.meta.hidden) continue;
    if (!canAccess(subject, route.meta)) continue;

    if (route.children && route.children.length > 0) {
      const visibleChildren = buildMenuTree(route.children, subject);
      if (visibleChildren.length > 0) {
        result.push({
          path: route.path,
          title: route.meta.title,
          icon: route.meta.icon,
          children: visibleChildren,
        });
      }
    } else {
      result.push({
        path: route.path,
        title: route.meta.title,
        icon: route.meta.icon,
      });
    }
  }

  return result;
}

export function flattenMenuLeaves(items: MenuItem[], parentTitle?: string): {
  path: string;
  title: string;
  group: string;
  icon?: MenuItem['icon'];
}[] {
  const leaves: {
    path: string;
    title: string;
    group: string;
    icon?: MenuItem['icon'];
  }[] = [];

  for (const item of items) {
    if (item.children && item.children.length > 0) {
      leaves.push(...flattenMenuLeaves(item.children, item.title));
    } else {
      leaves.push({
        path: item.path,
        title: item.title,
        group: parentTitle || '主导航',
        icon: item.icon,
      });
    }
  }

  return leaves;
}

export function findRouteByPath(
  routes: AppRouteConfig[],
  pathname: string,
): AppRouteConfig | null {
  for (const route of routes) {
    if (route.path === pathname && !route.children?.length) {
      return route;
    }
    if (route.children) {
      const found = findRouteByPath(route.children, pathname);
      if (found) return found;
    }
  }
  return null;
}

export function deriveBreadcrumbs(
  routes: AppRouteConfig[],
  pathname: string,
): BreadcrumbItem[] {
  for (const route of routes) {
    if (route.path === pathname) {
      return [{ path: route.path, title: route.meta.title }];
    }
    if (route.children) {
      const childTrail = deriveBreadcrumbs(route.children, pathname);
      if (childTrail.length > 0) {
        return [{ path: route.path, title: route.meta.title }, ...childTrail];
      }
    }
  }
  return [];
}
