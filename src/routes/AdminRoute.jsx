import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAdminAuth } from '@/hooks/useAdminAuth'
import { useAuth } from '@/hooks/useAuth'

const AdminRoute = () => {
  const { adminUser } = useAdminAuth()
  const { user, isAuthenticated } = useAuth()
  const location = useLocation()

  const isAdmin = Boolean(
    (adminUser && adminUser.role === 'admin') || (isAuthenticated && user && user.role === 'admin')
  )

  if (!isAdmin) {
    return (
      <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
    )
  }

  return <Outlet />
}

export default AdminRoute