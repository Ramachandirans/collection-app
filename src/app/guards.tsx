import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth, type AppRole } from '../features/auth/AuthContext'

export function AuthGuard() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace state={{ from: location.pathname }} />
}

export function RoleGuard({ allowedRoles }: Readonly<{ allowedRoles: AppRole[] }>) {
  const { role } = useAuth()
  return allowedRoles.includes(role) ? <Outlet /> : <Navigate to="/" replace />
}
