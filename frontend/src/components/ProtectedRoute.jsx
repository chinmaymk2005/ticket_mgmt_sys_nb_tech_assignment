import { Navigate, Outlet } from 'react-router-dom'
import { isAuthenticated } from '../utils/auth'

export default function ProtectedRoute({ role }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />
  }
  if (role) {
    const user = JSON.parse(localStorage.getItem('nb_user') || 'null')
    if (user?.role !== role) {
      return <Navigate to="/dashboard" replace />
    }
  }
  return <Outlet />
}
