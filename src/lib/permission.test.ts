import { describe, expect, it } from 'vitest';
import { canAccess, hasPermission, hasRole } from '@/lib/permission';
import { buildMenuTree, deriveBreadcrumbs } from '@/router/menu';
import type { AppRouteConfig } from '@/router/types';

describe('permission helpers', () => {
  it('allows access when no roles or permissions are required', () => {
    expect(canAccess(null, {})).toBe(true);
    expect(hasRole([], undefined)).toBe(true);
    expect(hasPermission([], [])).toBe(true);
  });

  it('denies access when subject is missing and rule is specified', () => {
    expect(canAccess(null, { roles: ['admin'] })).toBe(false);
    expect(canAccess(null, { permissions: ['user:create'] })).toBe(false);
  });

  it('matches roles and permission codes including wildcard', () => {
    const admin = { roles: ['admin'], permissions: ['*'] };
    const viewer = { roles: ['viewer'], permissions: ['user:view'] };

    expect(canAccess(admin, { roles: ['admin'], permissions: ['user:delete'] })).toBe(true);
    expect(canAccess(viewer, { permissions: ['user:view'] })).toBe(true);
    expect(canAccess(viewer, { permissions: ['user:create'] })).toBe(false);
    expect(canAccess(viewer, { roles: ['admin'] })).toBe(false);
  });
});

describe('menu tree & breadcrumbs', () => {
  const sampleRoutes: AppRouteConfig[] = [
    { path: '/dashboard', meta: { title: '工作台', pinned: true } },
    {
      path: '/system',
      meta: { title: '系统管理' },
      children: [
        { path: '/system/users', meta: { title: '用户管理', permissions: ['user:view'] } },
        { path: '/system/access', meta: { title: '权限说明', roles: ['admin'] } },
      ],
    },
  ];

  it('filters unauthorized routes from sidebar menu tree', () => {
    const viewerMenu = buildMenuTree(sampleRoutes, {
      roles: ['viewer'],
      permissions: ['user:view'],
    });
    expect(viewerMenu).toHaveLength(2);
    expect(viewerMenu[1]?.children?.map((c) => c.path)).toEqual(['/system/users']);
  });

  it('derives breadcrumb trail from nested static routes', () => {
    const trail = deriveBreadcrumbs(sampleRoutes, '/system/users');
    expect(trail.map((b) => b.title)).toEqual(['系统管理', '用户管理']);
  });
});
