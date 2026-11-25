import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { useAppStore } from '../../shared/stores/appStore'
import { useSessionStore } from '../../shared/stores/sessionStore'
import { ProtectedRoute } from './ProtectedRoute'

function AppRoutes() {
  return (
    <MemoryRouter initialEntries={['/go']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/auth" element={<div>AUTH</div>} />
        <Route path="/onboarding" element={<div>ONBOARDING</div>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/go" element={<div>GO</div>} />
        </Route>
      </Routes>
    </MemoryRouter>
  )
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    localStorage.clear()
    useSessionStore.setState({ user: null, isAuthenticated: false, pendingContact: null, _hasHydrated: true })
    useAppStore.setState({ onboardingDone: true, _hasHydrated: true })
  })

  it('redirects to /auth when not authenticated', () => {
    render(<AppRoutes />)
    expect(screen.getByText('AUTH')).toBeInTheDocument()
  })

  it('allows access when authenticated and onboarding done', () => {
    useSessionStore.setState({ user: { id: '1', name: 'U' }, isAuthenticated: true, pendingContact: null, _hasHydrated: true })
    render(<AppRoutes />)
    expect(screen.getByText('GO')).toBeInTheDocument()
  })

  it('redirects to /onboarding when authenticated but onboarding not done', () => {
    useSessionStore.setState({ user: { id: '1', name: 'U' }, isAuthenticated: true, pendingContact: null, _hasHydrated: true })
    useAppStore.setState({ onboardingDone: false, _hasHydrated: true })
    render(<AppRoutes />)
    expect(screen.getByText('ONBOARDING')).toBeInTheDocument()
  })
})
