import * as React from 'react';
import { type AccessRule, canAccess } from '@/lib/permission';
import { useAuthStore } from '@/stores/auth-store';

export function usePermission(rule: AccessRule): boolean {
  const user = useAuthStore((s) => s.user);
  return canAccess(user, rule);
}

interface PermissionGuardProps extends AccessRule {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function PermissionGuard({
  roles,
  permissions,
  children,
  fallback = null,
}: PermissionGuardProps) {
  const allowed = usePermission({ roles, permissions });
  if (!allowed) return <>{fallback}</>;
  return <>{children}</>;
}
