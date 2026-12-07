import type { LucideIcon } from 'lucide-react';
import { LayoutDashboard, Settings, ShieldCheck, Users } from 'lucide-react';
import * as React from 'react';
import type { AccessRule } from '@/lib/permission';

export interface RouteMeta extends AccessRule {
  title: string;
  icon?: LucideIcon;
  hidden?: boolean;
  pinned?: boolean;
  keepAlive?: boolean;
}

export interface AppRouteConfig {
  path: string;
  meta: RouteMeta;
  element?: React.ReactNode;
  children?: AppRouteConfig[];
}

export interface MenuItem {
  path: string;
  title: string;
  icon?: LucideIcon;
  children?: MenuItem[];
}

export interface BreadcrumbItem {
  path: string;
  title: string;
}

export const STATIC_ROUTES_META = {
  dashboard: {
    path: '/dashboard',
    meta: {
      title: '工作台',
      icon: LayoutDashboard,
      pinned: true,
      keepAlive: true,
    },
  },
  system: {
    path: '/system',
    meta: {
      title: '系统管理',
      icon: Settings,
    },
  },
  users: {
    path: '/system/users',
    meta: {
      title: '用户管理',
      icon: Users,
      permissions: ['user:view'],
      keepAlive: true,
    },
  },
  access: {
    path: '/system/access',
    meta: {
      title: '权限说明',
      icon: ShieldCheck,
      roles: ['admin'],
      keepAlive: true,
    },
  },
} as const;
