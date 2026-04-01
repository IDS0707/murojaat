import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function ProtectedRoute({ children, expectedRole }) {
  const { user } = useAuth()

  if (!user) {
    if (expectedRole === 'admin') return <Navigate to="/admin/login" replace />
    return <Navigate to="/user/login" replace />
  }

  if (expectedRole && user.role !== expectedRole) {
    if (user.role === 'admin') return <Navigate to="/admin/panel" replace />
    return <Navigate to="/user/dashboard" replace />
  }

  return children
}
