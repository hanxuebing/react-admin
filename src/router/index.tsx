import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ForbiddenPage } from '@/features/auth/forbidden-page';
import { LoginPage } from '@/features/auth/login-page';
import { NotFoundPage } from '@/features/auth/not-found-page';
import { DashboardPage } from '@/features/dashboard/dashboard-page';
import { AccessPage } from '@/features/system/access-page';
import { UsersPage } from '@/features/users/users-page';
import { AdminShell } from '@/layouts/admin-shell';
import { canAccess } from '@/lib/permission';
import { useAuthStore } from '@/stores/auth-store';
import { findRouteByPath } from './menu';
import { type AppRouteConfig, STATIC_ROUTES_META } from './types';

export const appRoutes: AppRouteConfig[] = [
  {
    ...STATIC_ROUTES_META.dashboard,
    element: <DashboardPage />,
  },
  {
    ...STATIC_ROUTES_META.system,
    children: [
      {
        ...STATIC_ROUTES_META.users,
        element: <UsersPage />,
      },
      {
        ...STATIC_ROUTES_META.access,
        element: <AccessPage />,
      },
    ],
  },
];

function ProtectedShell() {
  const location = useLocation();
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);

  if (!token || !user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  const matched = findRouteByPath(appRoutes, location.pathname);
  if (!matched) {
    return <NotFoundPage />;
  }

  if (!canAccess(user, matched.meta)) {
    return <ForbiddenPage />;
  }

  return <AdminShell routes={appRoutes} />;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/403" element={<ForbiddenPage />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/*" element={<ProtectedShell />} />
    </Routes>
  );
}
