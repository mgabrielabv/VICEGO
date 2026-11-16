import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAppStore } from '../../shared/stores/appStore'
import { useSessionStore } from '../../shared/stores/sessionStore'

export function ProtectedRoute() {
  const isAuthenticated = useSessionStore((s) => s.isAuthenticated)
  const onboardingDone = useAppStore((s) => s.onboardingDone)
  const location = useLocation()
  if (!isAuthenticated) {
    return <Navigate to="/auth" replace state={{ from: location }} />
  }
  if (!onboardingDone) {
    return <Navigate to="/onboarding" replace />
  }
  return <Outlet />
}
