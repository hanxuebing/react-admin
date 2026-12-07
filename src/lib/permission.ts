export interface AccessRule {
  roles?: readonly string[];
  permissions?: readonly string[];
}

export interface AccessSubject {
  roles: readonly string[];
  permissions: readonly string[];
}

export function hasRole(
  userRoles: readonly string[],
  requiredRoles?: readonly string[],
): boolean {
  if (!requiredRoles || requiredRoles.length === 0) return true;
  return requiredRoles.some((role) => userRoles.includes(role));
}

export function hasPermission(
  userPermissions: readonly string[],
  requiredPermissions?: readonly string[],
): boolean {
  if (!requiredPermissions || requiredPermissions.length === 0) return true;
  if (userPermissions.includes('*')) return true;
  return requiredPermissions.some((code) => userPermissions.includes(code));
}

export function canAccess(subject: AccessSubject | null, rule?: AccessRule): boolean {
  if (!rule || (!rule.roles?.length && !rule.permissions?.length)) {
    return true;
  }
  if (!subject) return false;
  return (
    hasRole(subject.roles, rule.roles) &&
    hasPermission(subject.permissions, rule.permissions)
  );
}
