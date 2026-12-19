import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthContext'

export default function ProtectedRoute({ children }) {
  const { user, loading, error } = useAuth()

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-ink">Loading Payload Bench...</div>
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 text-danger" role="alert">
        Unable to check your sign-in status: {error}
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}